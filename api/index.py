from fastapi import FastAPI, HTTPException, status, File, UploadFile, Form
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from pymongo import MongoClient
import bcrypt
import uvicorn
import os
import uuid
from typing import List

app = FastAPI()

# app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

uri = "mongodb+srv://varkeydenny11_db_user:UmX5LHgEHuH6vYaJ@cluster0.egxjx5g.mongodb.net/?appName=Cluster0"

# Note: We added tlsAllowInvalidCertificates=True and serverSelectionTimeoutMS just in case it's a network/proxy issue, but the main issue was likely IP whitelisting as you were testing locally. If you still get bad auth, it means the IP or credentials are wrong on Atlas!
client = MongoClient(uri, serverSelectionTimeoutMS=5000)

db = client['auth_db']
users_collection = db['users']

class UserRegister(BaseModel):
    name: str
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

lambo_parts_collection = db['lambo_parts']

def seed_lambo_parts():
    if lambo_parts_collection.count_documents({}) == 0:
        parts = [
            {"id": "p1", "name": "AC VENT", "price": 450, "image": "https://images.unsplash.com/photo-1600705722908-bab1e61c0b4d?auto=format&fit=crop&q=80&w=300"},
            {"id": "p2", "name": "DOOR HANDLE", "price": 250, "image": "https://images.unsplash.com/photo-1619719015339-133a13052ce5?auto=format&fit=crop&q=80&w=300"},
            {"id": "p3", "name": "BODYKIT", "price": 3500, "image": "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=300"},
            {"id": "p4", "name": "EXHAUST", "price": 1800, "image": "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&q=80&w=300"},
            {"id": "p5", "name": "HEADLIGHTS", "price": 1200, "image": "https://images.unsplash.com/photo-1541891969248-0ca1a9415668?auto=format&fit=crop&q=80&w=300"},
            {"id": "p6", "name": "TAILLIGHTS", "price": 950, "image": "https://images.unsplash.com/photo-1544839655-a0ee07e596bb?auto=format&fit=crop&q=80&w=300"},
            {"id": "p7", "name": "SPOILER", "price": 1500, "image": "https://images.unsplash.com/photo-1563720360172-67b8f3dce741?auto=format&fit=crop&q=80&w=300"},
            {"id": "p8", "name": "GRILLE", "price": 850, "image": "https://images.unsplash.com/photo-1507136566006-ce28825dbbe9?auto=format&fit=crop&q=80&w=300"}
        ]
        lambo_parts_collection.insert_many(parts)

seed_lambo_parts()

@app.get("/api/lambo/parts")
async def get_lambo_parts():
    parts = list(lambo_parts_collection.find({}, {"_id": 0}))
    return {"parts": parts}

porsche_parts_collection = db['porsche_parts']

def seed_porsche_parts():
    if porsche_parts_collection.count_documents({}) == 0:
        parts = [
            {"id": "po1", "name": "PORSCHE EXHAUST", "price": 2500, "image": "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&q=80&w=300"},
            {"id": "po2", "name": "PORSCHE HEADLIGHTS", "price": 3200, "image": "https://images.unsplash.com/photo-1541891969248-0ca1a9415668?auto=format&fit=crop&q=80&w=300"},
            {"id": "po3", "name": "PORSCHE BRAKES", "price": 4000, "image": "https://images.unsplash.com/photo-1623912170823-7fa342cecf17?auto=format&fit=crop&q=80&w=300"},
            {"id": "po4", "name": "PORSCHE SPOILER", "price": 2800, "image": "https://images.unsplash.com/photo-1563720360172-67b8f3dce741?auto=format&fit=crop&q=80&w=300"}
        ]
        porsche_parts_collection.insert_many(parts)

seed_porsche_parts()

@app.get("/api/porsche/parts")
async def get_porsche_parts():
    parts = list(porsche_parts_collection.find({}, {"_id": 0}))
    return {"parts": parts}

ferrari_parts_collection = db['ferrari_parts']

def seed_ferrari_parts():
    if ferrari_parts_collection.count_documents({}) == 0:
        parts = [
            {"id": "fe1", "name": "FERRARI EXHAUST", "price": 4500, "image": "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&q=80&w=300"},
            {"id": "fe2", "name": "FERRARI HEADLIGHTS", "price": 5200, "image": "https://images.unsplash.com/photo-1541891969248-0ca1a9415668?auto=format&fit=crop&q=80&w=300"},
            {"id": "fe3", "name": "FERRARI WHEELS", "price": 8000, "image": "https://images.unsplash.com/photo-1623912170823-7fa342cecf17?auto=format&fit=crop&q=80&w=300"}
        ]
        ferrari_parts_collection.insert_many(parts)

seed_ferrari_parts()

@app.get("/api/ferrari/parts")
async def get_ferrari_parts():
    parts = list(ferrari_parts_collection.find({}, {"_id": 0}))
    return {"parts": parts}

bmw_parts_collection = db['bmw_parts']

def seed_bmw_parts():
    if bmw_parts_collection.count_documents({}) == 0:
        parts = [
            {"id": "b1", "name": "BMW M PERFORMANCE EXHAUST", "price": 3500, "image": "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&q=80&w=300"},
            {"id": "b2", "name": "BMW LASERLIGHTS", "price": 4200, "image": "https://images.unsplash.com/photo-1541891969248-0ca1a9415668?auto=format&fit=crop&q=80&w=300"},
            {"id": "b3", "name": "BMW CARBON GRILLE", "price": 1800, "image": "https://images.unsplash.com/photo-1507136566006-ce28825dbbe9?auto=format&fit=crop&q=80&w=300"}
        ]
        bmw_parts_collection.insert_many(parts)

seed_bmw_parts()

@app.get("/api/bmw/parts")
async def get_bmw_parts():
    parts = list(bmw_parts_collection.find({}, {"_id": 0}))
    return {"parts": parts}

class CheckoutItem(BaseModel):
    id: str
    name: str
    price: float
    quantity: int

class CheckoutPayload(BaseModel):
    user_email: str
    items: List[CheckoutItem]

@app.post("/api/checkout")
async def checkout(payload: CheckoutPayload):
    total = sum(i.price * i.quantity for i in payload.items)
    return {"message": f"Successfully processed checkout for ${total}. Thank you for your purchase!"}

seller_requests_collection = db['seller_requests']

class SellerRequest(BaseModel):
    partName: str
    sellerName: str
    price: float
    image: str
    carModel: str

@app.post("/api/seller-requests")
async def create_seller_request(
    partName: str = Form(...),
    sellerName: str = Form(...),
    price: float = Form(...),
    carModel: str = Form(...),
    file: UploadFile = File(...)
):
    # Save physical file to disk
    file_ext = file.filename.split(".")[-1]
    unique_filename = f"{uuid.uuid4().hex}.{file_ext}"
    file_path = f"uploads/{unique_filename}"
    
    with open(file_path, "wb") as buffer:
        buffer.write(await file.read())

    # Save details to DB, linking internal relative path (so frontend can load it)
    req_dict = {
        "id": uuid.uuid4().hex,
        "partName": partName,
        "sellerName": sellerName,
        "price": price,
        "carModel": carModel,
        "image": f"http://localhost:8000/{file_path}"
    }
    
    seller_requests_collection.insert_one(req_dict)
    return {"message": "Request submitted securely"}

@app.get("/api/seller-requests")
async def get_seller_requests():
    requests = list(seller_requests_collection.find({}, {"_id": 0}))
    return {"requests": requests}

class ActionRequest(BaseModel):
    action: str

@app.post("/api/admin/action-request/{req_id}")
async def action_seller_request(req_id: str, payload: ActionRequest):
    req_doc = seller_requests_collection.find_one({"id": req_id})
    if not req_doc:
        raise HTTPException(status_code=404, detail="Request not found")
        
    if payload.action == 'approve':
        car_model = req_doc.get("carModel")
        part = {
            "id": req_doc["id"],
            "name": req_doc["partName"],
            "price": req_doc["price"],
            "image": req_doc["image"]
        }
        if car_model == "lambo":
            lambo_parts_collection.insert_one(part)
        elif car_model == "ferrari":
            db['ferrari_parts'].insert_one(part)
        elif car_model == "porsche":
            db['porsche_parts'].insert_one(part)
        elif car_model == "bmw":
            db['bmw_parts'].insert_one(part)
            
    seller_requests_collection.delete_one({"id": req_id})
    return {"message": f"Request {payload.action}d"}

class UserProfileUpdate(BaseModel):
    email: str
    avatar: str
    phone: str
    address: str
    bio: str

@app.post("/api/profile")
async def update_profile(profile: UserProfileUpdate):
    users_collection.update_one(
        {"email": profile.email},
        {"$set": {
            "avatar": profile.avatar,
            "phone": profile.phone,
            "address": profile.address,
            "bio": profile.bio
        }}
    )
    return {"message": "Profile updated successfully"}

@app.post("/api/register")
async def register(user: UserRegister):
    existing_user = users_collection.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_pw = hash_password(user.password)
    new_user = {
        "name": user.name,
        "email": user.email,
        "password": hashed_pw
    }
    users_collection.insert_one(new_user)
    return {"message": "User registered successfully"}

@app.post("/api/login")
async def login(user: UserLogin):
    existing_user = users_collection.find_one({"email": user.email})
    if not existing_user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    if not verify_password(user.password, existing_user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    return {
        "message": "Login successful", 
        "name": existing_user["name"],
        "email": existing_user.get("email", ""),
        "avatar": existing_user.get("avatar", "")
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
