from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class RoomPermission(Base):
    __tablename__ = "room_permissions"
    
    id = Column(Integer, primary_key=True, index=True)
    room_id = Column(String, ForeignKey("rooms.id"), nullable=False, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    role = Column(String, nullable=False)  # 'owner', 'editor', 'viewer'
    
    # Relationships
    room = relationship("Room", back_populates="permissions")
    user = relationship("User", back_populates="permissions")
