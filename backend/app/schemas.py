from pydantic import BaseModel, EmailStr
from typing import List, Optional, Any, Dict
from datetime import datetime

# User Schemas
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

# Stroke Schemas
class StrokeBase(BaseModel):
    data: Dict[str, Any]

class StrokeCreate(StrokeBase):
    pass

class Stroke(StrokeBase):
    id: int
    room_id: str
    created_at: datetime
    
    class Config:
        from_attributes = True

# Room Schemas
class RoomCreate(BaseModel):
    id: Optional[str] = None

class Room(BaseModel):
    id: str
    owner_id: Optional[str] = None
    is_public: bool = False
    created_at: datetime
    
    class Config:
        from_attributes = True

# WebSocket Message Schemas
class WSMessage(BaseModel):
    type: str  # 'draw', 'clear', 'join', 'leave', 'sync'
    payload: Any
    room_id: str
