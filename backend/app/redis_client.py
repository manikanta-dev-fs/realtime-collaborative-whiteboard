import redis.asyncio as redis
from app.config import get_settings
import json

settings = get_settings()

class RedisClient:
    def __init__(self):
        self.redis = redis.from_url(settings.REDIS_URL, encoding="utf-8", decode_responses=True)

    async def close(self):
        await self.redis.close()

    async def add_stroke_to_cache(self, room_id: str, stroke_data: str):
        # Store latest strokes in a list for quick retrieval
        await self.redis.rpush(f"room:{room_id}:strokes", stroke_data)

    async def bulk_add_strokes_to_cache(self, room_id: str, strokes_data: list):
        if strokes_data:
            await self.redis.rpush(f"room:{room_id}:strokes", *strokes_data)

    async def get_cached_strokes(self, room_id: str):
        return await self.redis.lrange(f"room:{room_id}:strokes", 0, -1)
    
    async def clear_room_cache(self, room_id: str):
        await self.redis.delete(f"room:{room_id}:strokes")
    
    # Presence Tracking
    async def add_user_to_room(self, room_id: str, user_id: str, user_name: str):
        """Add user to room presence set"""
        user_data = json.dumps({"id": user_id, "name": user_name})
        await self.redis.hset(f"room:{room_id}:users", user_id, user_data)
    
    async def remove_user_from_room(self, room_id: str, user_id: str):
        """Remove user from room presence set"""
        await self.redis.hdel(f"room:{room_id}:users", user_id)
    
    async def get_room_users(self, room_id: str):
        """Get all users in a room"""
        users_data = await self.redis.hgetall(f"room:{room_id}:users")
        return [json.loads(data) for data in users_data.values()] if users_data else []

redis_client = RedisClient()
