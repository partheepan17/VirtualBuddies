from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient
from pydantic import BaseModel, EmailStr
from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta
import os
from typing import Optional, List
import uuid
from dotenv import load_dotenv
from buddy_service import buddy_service

load_dotenv()

app = FastAPI(title="BuddyMatch API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database connection
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017/buddymatch")
client = MongoClient(MONGO_URL)
db = client.buddymatch

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
JWT_ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("JWT_ACCESS_TOKEN_EXPIRE_MINUTES", 30))

# Models
class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str
    age: int
    gender: str  # "male", "female", "other"
    intent: str  # "dating", "matrimony", "both"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserProfile(BaseModel):
    name: str
    age: int
    gender: str
    intent: str
    location: Optional[str] = None
    bio: Optional[str] = None
    interests: List[str] = []
    preferences: dict = {}

class MatchAction(BaseModel):
    target_user_id: str
    action: str  # "like", "skip", "buddy_chat"

class BuddyAdviceRequest(BaseModel):
    situation: str

class ConversationStartersRequest(BaseModel):
    match_user_id: str

# Helper functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET_KEY, algorithms=[JWT_ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = db.users.find_one({"user_id": user_id})
    if user is None:
        raise credentials_exception
    return user

# API Routes
@app.get("/api/")
async def root():
    return {"message": "BuddyMatch API is running!"}

@app.post("/api/auth/register")
async def register(user_data: UserRegister):
    # Check if user already exists
    if db.users.find_one({"email": user_data.email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Age validation
    if user_data.age < 18:
        raise HTTPException(status_code=400, detail="Must be at least 18 years old")
    
    # Create user
    user_id = str(uuid.uuid4())
    hashed_password = get_password_hash(user_data.password)
    
    user_doc = {
        "user_id": user_id,
        "email": user_data.email,
        "password": hashed_password,
        "name": user_data.name,
        "age": user_data.age,
        "gender": user_data.gender,
        "intent": user_data.intent,
        "location": None,
        "bio": None,
        "interests": [],
        "preferences": {
            "age_range": [18, 100],
            "distance": 50,
            "intent": "both" if user_data.intent == "both" else user_data.intent
        },
        "photos": [],
        "created_at": datetime.utcnow(),
        "is_active": True
    }
    
    db.users.insert_one(user_doc)
    
    # Create access token
    access_token_expires = timedelta(minutes=JWT_ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user_id}, expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "user_id": user_id,
            "name": user_data.name,
            "email": user_data.email,
            "intent": user_data.intent
        }
    }

@app.post("/api/auth/login")
async def login(user_data: UserLogin):
    user = db.users.find_one({"email": user_data.email})
    if not user or not verify_password(user_data.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    access_token_expires = timedelta(minutes=JWT_ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user["user_id"]}, expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "user_id": user["user_id"],
            "name": user["name"],
            "email": user["email"],
            "intent": user["intent"]
        }
    }

@app.get("/api/profile/me")
async def get_my_profile(current_user = Depends(get_current_user)):
    return {
        "user_id": current_user["user_id"],
        "name": current_user["name"],
        "age": current_user["age"],
        "gender": current_user["gender"],
        "intent": current_user["intent"],
        "location": current_user.get("location"),
        "bio": current_user.get("bio"),
        "interests": current_user.get("interests", []),
        "preferences": current_user.get("preferences", {}),
        "photos": current_user.get("photos", [])
    }

@app.put("/api/profile/me")
async def update_profile(profile_data: UserProfile, current_user = Depends(get_current_user)):
    update_data = {
        "name": profile_data.name,
        "age": profile_data.age,
        "gender": profile_data.gender,
        "intent": profile_data.intent,
        "location": profile_data.location,
        "bio": profile_data.bio,
        "interests": profile_data.interests,
        "preferences": profile_data.preferences,
        "updated_at": datetime.utcnow()
    }
    
    db.users.update_one(
        {"user_id": current_user["user_id"]},
        {"$set": update_data}
    )
    
    return {"message": "Profile updated successfully"}

@app.get("/api/matches/discover")
async def discover_matches(current_user = Depends(get_current_user)):
    # Get users that haven't been liked/skipped yet
    user_actions = list(db.match_actions.find({"user_id": current_user["user_id"]}))
    seen_user_ids = [action["target_user_id"] for action in user_actions]
    seen_user_ids.append(current_user["user_id"])  # Don't show self
    
    # Build match criteria
    match_criteria = {
        "user_id": {"$nin": seen_user_ids},
        "is_active": True
    }
    
    # Filter by intent compatibility
    user_intent = current_user["intent"]
    if user_intent != "both":
        match_criteria["$or"] = [
            {"intent": user_intent},
            {"intent": "both"}
        ]
    
    # Filter by age preferences
    preferences = current_user.get("preferences", {})
    age_range = preferences.get("age_range", [18, 100])
    match_criteria["age"] = {"$gte": age_range[0], "$lte": age_range[1]}
    
    # Get potential matches
    matches = list(db.users.find(match_criteria).limit(10))
    
    # Format response
    formatted_matches = []
    for match in matches:
        formatted_matches.append({
            "user_id": match["user_id"],
            "name": match["name"],
            "age": match["age"],
            "gender": match["gender"],
            "intent": match["intent"],
            "location": match.get("location"),
            "bio": match.get("bio"),
            "interests": match.get("interests", []),
            "photos": match.get("photos", [])
        })
    
    return {"matches": formatted_matches}

@app.post("/api/matches/action")
async def match_action(action_data: MatchAction, current_user = Depends(get_current_user)):
    # Record the action
    action_doc = {
        "user_id": current_user["user_id"],
        "target_user_id": action_data.target_user_id,
        "action": action_data.action,
        "created_at": datetime.utcnow()
    }
    
    db.match_actions.insert_one(action_doc)
    
    # Check for mutual like
    is_match = False
    if action_data.action == "like":
        mutual_like = db.match_actions.find_one({
            "user_id": action_data.target_user_id,
            "target_user_id": current_user["user_id"],
            "action": "like"
        })
        
        if mutual_like:
            # Create match
            match_doc = {
                "match_id": str(uuid.uuid4()),
                "user_1": current_user["user_id"],
                "user_2": action_data.target_user_id,
                "created_at": datetime.utcnow(),
                "status": "active"
            }
            db.matches.insert_one(match_doc)
            is_match = True
    
    return {
        "success": True,
        "is_match": is_match,
        "message": "It's a match! 🎉" if is_match else "Action recorded"
    }

@app.get("/api/matches/my-matches")
async def get_my_matches(current_user = Depends(get_current_user)):
    # Find all matches for current user
    matches = list(db.matches.find({
        "$or": [
            {"user_1": current_user["user_id"]},
            {"user_2": current_user["user_id"]}
        ],
        "status": "active"
    }))
    
    formatted_matches = []
    for match in matches:
        # Get the other user's info
        other_user_id = match["user_2"] if match["user_1"] == current_user["user_id"] else match["user_1"]
        other_user = db.users.find_one({"user_id": other_user_id})
        
        if other_user:
            formatted_matches.append({
                "match_id": match["match_id"],
                "user": {
                    "user_id": other_user["user_id"],
                    "name": other_user["name"],
                    "age": other_user["age"],
                    "photos": other_user.get("photos", [])
                },
                "created_at": match["created_at"]
            })
    
    return {"matches": formatted_matches}

# Virtual Buddy Endpoints
@app.post("/api/buddy/chat")
async def initiate_buddy_chat(action_data: MatchAction, current_user = Depends(get_current_user)):
    """Initiate Virtual Buddy conversation between two potential matches"""
    try:
        # Get target user profile
        target_user = db.users.find_one({"user_id": action_data.target_user_id})
        if not target_user:
            raise HTTPException(status_code=404, detail="Target user not found")
        
        # Check if buddy conversation already exists
        existing_conversation = db.buddy_conversations.find_one({
            "$or": [
                {"user_1": current_user["user_id"], "user_2": action_data.target_user_id},
                {"user_1": action_data.target_user_id, "user_2": current_user["user_id"]}
            ]
        })
        
        if existing_conversation:
            return {
                "success": True,
                "conversation_id": existing_conversation["conversation_id"],
                "message": "Buddy conversation already exists",
                "existing": True
            }
        
        # Create buddy conversation
        conversation, compatibility_analysis = await buddy_service.buddy_conversation(
            current_user, target_user
        )
        
        # Store conversation and analysis
        conversation_doc = {
            "conversation_id": str(uuid.uuid4()),
            "user_1": current_user["user_id"],
            "user_2": action_data.target_user_id,
            "conversation": conversation,
            "compatibility_analysis": compatibility_analysis,
            "created_at": datetime.utcnow(),
            "status": "completed"
        }
        
        db.buddy_conversations.insert_one(conversation_doc)
        
        return {
            "success": True,
            "conversation_id": conversation_doc["conversation_id"],
            "compatibility_analysis": compatibility_analysis,
            "message": "Virtual Buddy conversation completed! Check your compatibility report."
        }
        
    except Exception as e:
        print(f"Error in buddy chat: {e}")
        raise HTTPException(status_code=500, detail="Failed to initiate buddy chat")

@app.get("/api/buddy/conversation/{conversation_id}")
async def get_buddy_conversation(conversation_id: str, current_user = Depends(get_current_user)):
    """Get Virtual Buddy conversation and compatibility analysis"""
    conversation = db.buddy_conversations.find_one({
        "conversation_id": conversation_id,
        "$or": [
            {"user_1": current_user["user_id"]},
            {"user_2": current_user["user_id"]}
        ]
    })
    
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    # Get the other user's info
    other_user_id = conversation["user_2"] if conversation["user_1"] == current_user["user_id"] else conversation["user_1"]
    other_user = db.users.find_one({"user_id": other_user_id})
    
    return {
        "conversation_id": conversation["conversation_id"],
        "other_user": {
            "user_id": other_user["user_id"],
            "name": other_user["name"],
            "age": other_user["age"]
        },
        "conversation": conversation["conversation"],
        "compatibility_analysis": conversation["compatibility_analysis"],
        "created_at": conversation["created_at"]
    }

@app.get("/api/buddy/conversations")
async def get_my_buddy_conversations(current_user = Depends(get_current_user)):
    """Get all Virtual Buddy conversations for current user"""
    conversations = list(db.buddy_conversations.find({
        "$or": [
            {"user_1": current_user["user_id"]},
            {"user_2": current_user["user_id"]}
        ]
    }).sort("created_at", -1))
    
    formatted_conversations = []
    for conv in conversations:
        other_user_id = conv["user_2"] if conv["user_1"] == current_user["user_id"] else conv["user_1"]
        other_user = db.users.find_one({"user_id": other_user_id})
        
        if other_user:
            formatted_conversations.append({
                "conversation_id": conv["conversation_id"],
                "other_user": {
                    "user_id": other_user["user_id"],
                    "name": other_user["name"],
                    "age": other_user["age"]
                },
                "compatibility_score": conv.get("compatibility_analysis", {}).get("compatibility_score", 0),
                "recommendation": conv.get("compatibility_analysis", {}).get("recommendation", "PENDING"),
                "created_at": conv["created_at"],
                "status": conv.get("status", "completed")
            })
    
    return {"conversations": formatted_conversations}

@app.post("/api/buddy/advice")
async def get_dating_advice(request: BuddyAdviceRequest, current_user = Depends(get_current_user)):
    """Get personalized dating advice from Virtual Buddy"""
    try:
        advice = await buddy_service.get_dating_advice(current_user, request.situation)
        return {
            "advice": advice,
            "timestamp": datetime.utcnow()
        }
    except Exception as e:
        print(f"Error getting advice: {e}")
        raise HTTPException(status_code=500, detail="Failed to get dating advice")

@app.post("/api/buddy/conversation-starters")
async def get_conversation_starters(request: ConversationStartersRequest, current_user = Depends(get_current_user)):
    """Get personalized conversation starters for a match"""
    try:
        # Get match user profile
        match_user = db.users.find_one({"user_id": request.match_user_id})
        if not match_user:
            raise HTTPException(status_code=404, detail="Match user not found")
        
        starters = await buddy_service.generate_conversation_starters(current_user, match_user)
        return {
            "conversation_starters": starters,
            "match_name": match_user["name"]
        }
    except Exception as e:
        print(f"Error generating conversation starters: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate conversation starters")

@app.post("/api/buddy/decision/{conversation_id}")
async def make_buddy_decision(conversation_id: str, action: str, current_user = Depends(get_current_user)):
    """Make a GO/NO_GO decision based on Virtual Buddy analysis"""
    if action not in ["go", "no_go"]:
        raise HTTPException(status_code=400, detail="Action must be 'go' or 'no_go'")
    
    # Get conversation
    conversation = db.buddy_conversations.find_one({
        "conversation_id": conversation_id,
        "$or": [
            {"user_1": current_user["user_id"]},
            {"user_2": current_user["user_id"]}
        ]
    })
    
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    # Get the other user
    other_user_id = conversation["user_2"] if conversation["user_1"] == current_user["user_id"] else conversation["user_1"]
    
    # Record the decision
    decision_doc = {
        "user_id": current_user["user_id"],
        "target_user_id": other_user_id,
        "conversation_id": conversation_id,
        "decision": action,
        "created_at": datetime.utcnow()
    }
    
    db.buddy_decisions.insert_one(decision_doc)
    
    # Check if both users made GO decisions
    if action == "go":
        mutual_go = db.buddy_decisions.find_one({
            "user_id": other_user_id,
            "target_user_id": current_user["user_id"],
            "conversation_id": conversation_id,
            "decision": "go"
        })
        
        if mutual_go:
            # Create match if both said GO
            match_doc = {
                "match_id": str(uuid.uuid4()),
                "user_1": current_user["user_id"],
                "user_2": other_user_id,
                "created_at": datetime.utcnow(),
                "status": "active",
                "source": "buddy_chat"
            }
            db.matches.insert_one(match_doc)
            
            return {
                "success": True,
                "mutual_go": True,
                "match_created": True,
                "message": "🎉 Both Virtual Buddies recommend this match! You can now start chatting directly."
            }
    
    return {
        "success": True,
        "mutual_go": False,
        "decision_recorded": True,
        "message": f"Decision recorded. {'Waiting for their Virtual Buddy decision.' if action == 'go' else 'No match will be created.'}"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)