from typing import Dict, List, Tuple
from fastapi import WebSocket
import json
from app.schemas import WSMessage

class ConnectionManager:
    def __init__(self):
        # stored as {room_id: [(WebSocket, user_info), ...]}
        self.active_rooms: Dict[str, List[Tuple[WebSocket, dict]]] = {}

    async def connect(self, websocket: WebSocket, room_id: str, user_info: dict = None):
        await websocket.accept()
        if room_id not in self.active_rooms:
            self.active_rooms[room_id] = []
        self.active_rooms[room_id].append((websocket, user_info or {}))

    def disconnect(self, websocket: WebSocket, room_id: str):
        if room_id in self.active_rooms:
            self.active_rooms[room_id] = [
                (ws, user) for ws, user in self.active_rooms[room_id]
                if ws != websocket
            ]
            if not self.active_rooms[room_id]:
                del self.active_rooms[room_id]

    async def broadcast(self, message: str, room_id: str, sender: WebSocket = None):
        if room_id in self.active_rooms:
            for connection, user_info in self.active_rooms[room_id]:
                if connection != sender:
                    await connection.send_text(message)
    
    def get_room_users(self, room_id: str):
        """Get list of users in a room from active connections"""
        if room_id in self.active_rooms:
            return [user_info for _, user_info in self.active_rooms[room_id]]
        return []

manager = ConnectionManager()
