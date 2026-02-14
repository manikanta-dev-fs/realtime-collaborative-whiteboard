from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
import uuid
import json

from app.database import get_db
from app import models, schemas
from app.redis_client import redis_client
from app.routers.auth import get_current_user

router = APIRouter(
    prefix="/api/rooms",
    tags=["rooms"]
)

@router.post("/", response_model=schemas.Room)
async def create_room(
    room: schemas.RoomCreate,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Create a new room with a random ID or use provided
    room_id = room.id if room.id else str(uuid.uuid4())[:8] # Short unique ID
    
    # Check if exists
    result = await db.execute(select(models.Room).filter(models.Room.id == room_id))
    existing_room = result.scalars().first()
    if existing_room:
        return existing_room
    
    new_room = models.Room(id=room_id, owner_id=current_user.id)
    db.add(new_room)
    
    # Create owner permission
    owner_permission = models.RoomPermission(
        room_id=room_id,
        user_id=current_user.id,
        role='owner'
    )
    db.add(owner_permission)
    
    await db.commit()
    await db.refresh(new_room)
    return new_room

@router.get("/{room_id}", response_model=schemas.Room)
async def get_room(room_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(models.Room).filter(models.Room.id == room_id))
    room = result.scalars().first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    return room

@router.get("/{room_id}/strokes", response_model=List[schemas.StrokeBase])
async def get_room_strokes(room_id: str, db: AsyncSession = Depends(get_db)):
    # Check if this room exists
    result = await db.execute(select(models.Room).filter(models.Room.id == room_id))
    room = result.scalars().first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
        
    # 1. Try Redis Cache
    cached_strokes = await redis_client.get_cached_strokes(room_id)
    if cached_strokes:
        # Redis returns list of strings, we need to parse them
        return [schemas.StrokeBase(data=json.loads(s)) for s in cached_strokes]

    # 2. Fallback to DB
    result = await db.execute(select(models.DrawingStroke).filter(models.DrawingStroke.room_id == room_id).order_by(models.DrawingStroke.created_at))
    strokes = result.scalars().all()
    
    # 3. Populate Cache (Write-Through/Cache-Aside)
    if strokes:
        # Extract data to store in Redis (list of JSON strings)
        strokes_data = [json.dumps(s.data) for s in strokes]
        await redis_client.bulk_add_strokes_to_cache(room_id, strokes_data)
    
    return strokes
