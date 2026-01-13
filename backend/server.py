from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt
import socketio
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = os.getenv("SECRET_KEY", "ludo_game_secret_key_change_in_production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_DAYS = 30
security = HTTPBearer()

# Socket.IO
sio = socketio.AsyncServer(
    async_mode='asgi',
    cors_allowed_origins='*',
    logger=True,
    engineio_logger=True
)

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Models
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    username: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class GuestLogin(BaseModel):
    username: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: Dict[str, Any]

class User(BaseModel):
    id: str
    email: Optional[str] = None
    username: str
    is_guest: bool = False
    avatar: str = "👤"
    coins: int = 1000
    total_games: int = 0
    wins: int = 0
    losses: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)

class GameRoom(BaseModel):
    id: str
    room_code: str
    host_id: str
    players: List[Dict[str, Any]] = []
    max_players: int = 4
    game_state: Optional[Dict[str, Any]] = None
    status: str = "waiting"  # waiting, playing, finished
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Utility functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=ACCESS_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        
        user = await db.users.find_one({"id": user_id})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        
        return User(**user)
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")

# Auth routes
@api_router.post("/auth/signup", response_model=Token)
async def signup(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user_id = str(uuid.uuid4())
    hashed_password = get_password_hash(user_data.password)
    
    user = User(
        id=user_id,
        email=user_data.email,
        username=user_data.username,
        is_guest=False
    )
    
    user_dict = user.dict()
    user_dict["hashed_password"] = hashed_password
    
    await db.users.insert_one(user_dict)
    
    # Create token
    access_token = create_access_token(data={"sub": user_id})
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        user=user.dict()
    )

@api_router.post("/auth/login", response_model=Token)
async def login(user_data: UserLogin):
    user = await db.users.find_one({"email": user_data.email})
    if not user or not verify_password(user_data.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    access_token = create_access_token(data={"sub": user["id"]})
    
    user_obj = User(**user)
    return Token(
        access_token=access_token,
        token_type="bearer",
        user=user_obj.dict()
    )

@api_router.post("/auth/guest", response_model=Token)
async def guest_login(guest_data: GuestLogin):
    user_id = str(uuid.uuid4())
    
    user = User(
        id=user_id,
        username=guest_data.username,
        is_guest=True
    )
    
    user_dict = user.dict()
    await db.users.insert_one(user_dict)
    
    access_token = create_access_token(data={"sub": user_id})
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        user=user.dict()
    )

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

# Game routes
@api_router.post("/rooms/create")
async def create_room(current_user: User = Depends(get_current_user)):
    room_code = ''.join(random.choices('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', k=6))
    room_id = str(uuid.uuid4())
    
    room = GameRoom(
        id=room_id,
        room_code=room_code,
        host_id=current_user.id,
        players=[{
            "id": current_user.id,
            "username": current_user.username,
            "avatar": current_user.avatar,
            "color": "red"
        }]
    )
    
    await db.rooms.insert_one(room.dict())
    
    return {"room_code": room_code, "room_id": room_id}

@api_router.post("/rooms/join/{room_code}")
async def join_room(room_code: str, current_user: User = Depends(get_current_user)):
    room = await db.rooms.find_one({"room_code": room_code, "status": "waiting"})
    
    if not room:
        raise HTTPException(status_code=404, detail="Room not found or already started")
    
    if len(room["players"]) >= 4:
        raise HTTPException(status_code=400, detail="Room is full")
    
    # Check if already in room
    if any(p["id"] == current_user.id for p in room["players"]):
        return {"room_id": room["id"], "already_joined": True}
    
    colors = ["red", "blue", "green", "yellow"]
    used_colors = [p["color"] for p in room["players"]]
    available_color = next(c for c in colors if c not in used_colors)
    
    new_player = {
        "id": current_user.id,
        "username": current_user.username,
        "avatar": current_user.avatar,
        "color": available_color
    }
    
    await db.rooms.update_one(
        {"id": room["id"]},
        {"$push": {"players": new_player}}
    )
    
    return {"room_id": room["id"], "color": available_color}

@api_router.get("/rooms/{room_id}")
async def get_room(room_id: str, current_user: User = Depends(get_current_user)):
    room = await db.rooms.find_one({"id": room_id}, {"_id": 0})
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    return room

@api_router.get("/profile/stats")
async def get_stats(current_user: User = Depends(get_current_user)):
    return {
        "total_games": current_user.total_games,
        "wins": current_user.wins,
        "losses": current_user.losses,
        "coins": current_user.coins
    }

# Socket.IO events
@sio.event
async def connect(sid, environ):
    logging.info(f"Client connected: {sid}")

@sio.event
async def disconnect(sid):
    logging.info(f"Client disconnected: {sid}")

@sio.event
async def join_game_room(sid, data):
    room_id = data.get('room_id')
    await sio.enter_room(sid, room_id)
    await sio.emit('player_joined', data, room=room_id, skip_sid=sid)

@sio.event
async def game_action(sid, data):
    room_id = data.get('room_id')
    await sio.emit('game_update', data, room=room_id)

@sio.event
async def start_game(sid, data):
    room_id = data.get('room_id')
    await db.rooms.update_one(
        {"id": room_id},
        {"$set": {"status": "playing"}}
    )
    await sio.emit('game_started', data, room=room_id)

# Include the router in the main app
app.include_router(api_router)

# Mount Socket.IO
socket_app = socketio.ASGIApp(sio, other_asgi_app=app)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(socket_app, host="0.0.0.0", port=8001)