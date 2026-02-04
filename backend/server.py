from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ===== MODELS =====

class ChordPosition(BaseModel):
    """Represents a chord at a specific position in a line"""
    position: int  # Character position in the line
    chord: str  # Chord name (e.g., 'C', 'Am', 'G7')

class SongLine(BaseModel):
    """Represents a line of lyrics with chords"""
    text: str  # The lyrics text
    chords: List[ChordPosition] = []  # Chords positioned above this line

class SongContent(BaseModel):
    """Complete song content structure"""
    lines: List[SongLine] = []

class Song(BaseModel):
    """Song document"""
    id: str
    title: str
    artist: Optional[str] = ""
    content: SongContent
    created_at: datetime
    updated_at: datetime

class SongCreate(BaseModel):
    """Song creation request"""
    title: str
    artist: Optional[str] = ""
    content: Optional[SongContent] = SongContent(lines=[])

class SongUpdate(BaseModel):
    """Song update request"""
    title: Optional[str] = None
    artist: Optional[str] = None
    content: Optional[SongContent] = None

class SongSummary(BaseModel):
    """Song summary for list view"""
    id: str
    title: str
    artist: Optional[str] = ""
    created_at: datetime
    updated_at: datetime

# ===== ROUTES =====

@api_router.get("/")
async def root():
    return {"message": "Cifras App API", "version": "1.0"}

@api_router.post("/songs", response_model=Song)
async def create_song(song_data: SongCreate):
    """Create a new song"""
    now = datetime.utcnow()
    song_dict = {
        "title": song_data.title,
        "artist": song_data.artist or "",
        "content": song_data.content.dict() if song_data.content else {"lines": []},
        "created_at": now,
        "updated_at": now
    }
    
    result = await db.songs.insert_one(song_dict)
    song_dict["id"] = str(result.inserted_id)
    song_dict["_id"] = str(result.inserted_id)
    
    return Song(**song_dict)

@api_router.get("/songs", response_model=List[SongSummary])
async def get_songs():
    """Get all songs (summary view)"""
    songs = await db.songs.find().sort("updated_at", -1).to_list(1000)
    
    result = []
    for song in songs:
        result.append(SongSummary(
            id=str(song["_id"]),
            title=song["title"],
            artist=song.get("artist", ""),
            created_at=song["created_at"],
            updated_at=song["updated_at"]
        ))
    
    return result

@api_router.get("/songs/{song_id}", response_model=Song)
async def get_song(song_id: str):
    """Get a specific song by ID"""
    try:
        song = await db.songs.find_one({"_id": ObjectId(song_id)})
        if not song:
            raise HTTPException(status_code=404, detail="Song not found")
        
        song["id"] = str(song["_id"])
        return Song(**song)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid song ID: {str(e)}")

@api_router.put("/songs/{song_id}", response_model=Song)
async def update_song(song_id: str, song_data: SongUpdate):
    """Update a song"""
    try:
        # Build update dict with only provided fields
        update_dict = {"updated_at": datetime.utcnow()}
        
        if song_data.title is not None:
            update_dict["title"] = song_data.title
        if song_data.artist is not None:
            update_dict["artist"] = song_data.artist
        if song_data.content is not None:
            update_dict["content"] = song_data.content.dict()
        
        result = await db.songs.find_one_and_update(
            {"_id": ObjectId(song_id)},
            {"$set": update_dict},
            return_document=True
        )
        
        if not result:
            raise HTTPException(status_code=404, detail="Song not found")
        
        result["id"] = str(result["_id"])
        return Song(**result)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Update failed: {str(e)}")

@api_router.delete("/songs/{song_id}")
async def delete_song(song_id: str):
    """Delete a song"""
    try:
        result = await db.songs.delete_one({"_id": ObjectId(song_id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Song not found")
        
        return {"message": "Song deleted successfully", "id": song_id}
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Delete failed: {str(e)}")

# Include the router in the main app
app.include_router(api_router)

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
