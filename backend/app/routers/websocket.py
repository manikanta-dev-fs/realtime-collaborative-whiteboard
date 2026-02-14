from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.websocket_manager import manager
from app import models, schemas
from app.auth import decode_access_token
import json
from app.redis_client import redis_client
from typing import Optional

router = APIRouter(tags=["websocket"])

@router.websocket("/ws/{room_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    room_id: str,
    token: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db)
):
    # Authenticate user via token
    user = None
    user_info = {"id": "anonymous", "name": "Anonymous"}
    
    if token:
        payload = decode_access_token(token)
        if payload:
            user_id = payload.get("sub")
            result = await db.execute(select(models.User).where(models.User.id == user_id))
            user = result.scalar_one_or_none()
            if user:
                user_info = {"id": user.id, "name": user.name, "email": user.email}
    
    await manager.connect(websocket, room_id, user_info)
    
    # Add user to presence set in Redis
    if user:
        await redis_client.add_user_to_room(room_id, user.id, user.name)
    
    # Broadcast join event
    await manager.broadcast(json.dumps({
        "type": "user_joined",
        "payload": {
            "user": user_info,
            "timestamp": str(json.dumps({}))  # Simple timestamp placeholder
        }
    }), room_id)
    
    # Check user's permission for this room
    user_role = None
    if user:
        permission_result = await db.execute(
            select(models.RoomPermission).where(
                models.RoomPermission.room_id == room_id,
                models.RoomPermission.user_id == user.id
            )
        )
        permission = permission_result.scalar_one_or_none()
        if permission:
            user_role = permission.role  # 'owner', 'editor', or 'viewer'
    
    try:
        while True:
            data = await websocket.receive_text()
            
            try:
                message = json.loads(data)
                msg_type = message.get("type")
                
                # Add user info to message
                message["user"] = user_info
                
                # Check permissions for write operations
                if msg_type in ["draw", "clear"]:
                    # Block viewers from editing
                    if user_role == "viewer":
                        await websocket.send_text(json.dumps({
                            "type": "error",
                            "payload": {"message": "Viewers cannot edit the whiteboard"}
                        }))
                        continue  # Skip processing this message
                
                # Broadcast with user identity
                await manager.broadcast(json.dumps(message), room_id, sender=websocket)
                
                if msg_type == "draw":
                    payload = message.get("payload")
                    stroke_data = payload
                    
                    # Cache in Redis
                    await redis_client.add_stroke_to_cache(room_id, json.dumps(stroke_data))
                    
                    # Persist to DB
                    try:
                        stroke = models.DrawingStroke(room_id=room_id, data=stroke_data)
                        db.add(stroke)
                        await db.commit()
                    except Exception as db_err:
                        print(f"DB Write Error: {db_err}")
                        await db.rollback()
                    
                elif msg_type == "clear":
                    await redis_client.clear_room_cache(room_id)
                    await db.execute(models.DrawingStroke.__table__.delete().where(models.DrawingStroke.room_id == room_id))
                    await db.commit()
                
                elif msg_type == "cursor":
                    # Just broadcast cursor position, don't persist
                    pass

            except Exception as e:
                print(f"Error processing message: {e}")
                
    except WebSocketDisconnect:
        manager.disconnect(websocket, room_id)
        
        # Remove user from presence
        if user:
            await redis_client.remove_user_from_room(room_id, user.id)
        
        # Broadcast leave event
        await manager.broadcast(json.dumps({
            "type": "user_left",
            "payload": {"user": user_info}
        }), room_id)
