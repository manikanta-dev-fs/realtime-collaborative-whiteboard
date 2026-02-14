from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Index, Boolean
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import datetime
import uuid
from app.database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String, unique=True, nullable=False, index=True)
    password_hash = Column(String, nullable=False)
    name = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    owned_rooms = relationship("Room", back_populates="owner")
    permissions = relationship("RoomPermission", back_populates="user")


class Room(Base):
    __tablename__ = "rooms"
    
    id = Column(String, primary_key=True, index=True)
    owner_id = Column(String, ForeignKey("users.id"), nullable=True)  # Nullable for migration
    is_public = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    strokes = relationship("DrawingStroke", back_populates="room", cascade="all, delete-orphan")
    owner = relationship("User", back_populates="owned_rooms")
    permissions = relationship("RoomPermission", back_populates="room", cascade="all, delete-orphan")


class RoomPermission(Base):
    __tablename__ = "room_permissions"
    
    id = Column(Integer, primary_key=True, index=True)
    room_id = Column(String, ForeignKey("rooms.id"), nullable=False, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    role = Column(String, nullable=False)  # 'owner', 'editor', 'viewer'
    
    # Relationships
    room = relationship("Room", back_populates="permissions")
    user = relationship("User", back_populates="permissions")


class DrawingStroke(Base):
    __tablename__ = "drawing_strokes"
    
    id = Column(Integer, primary_key=True, index=True)
    room_id = Column(String, ForeignKey("rooms.id"), index=True)
    data = Column(JSONB, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    room = relationship("Room", back_populates="strokes")

# Index for faster retrieval of strokes by room
Index('idx_strokes_room_id', DrawingStroke.room_id)
