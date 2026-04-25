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

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from pymongo.server_api import ServerApi

uri = "mongodb+srv://varkeydenny11_db_user:UmX5LHgEHuH6vYaJ@cluster0.egxjx5g.mongodb.net/?appName=Cluster0"

# Note: We added tlsAllowInvalidCertificates=True and serverSelectionTimeoutMS just in case it's a network/proxy issue, but the main issue was likely IP whitelisting as you were testing locally. If you still get bad auth, it means the IP or credentials are wrong on Atlas!
client = MongoClient(uri, server_api=ServerApi('1'), tlsAllowInvalidCertificates=True, serverSelectionTimeoutMS=5000)

db = client['auth_db']
users_collection = db['users']

class UserRegister(BaseModel):
    name: str
    email: str
    password: str
    role: str = "customer" # "customer" or "seller"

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

import datetime

class CheckoutItem(BaseModel):
    id: str
    name: str
    price: float
    quantity: int

class CheckoutPayload(BaseModel):
    user_email: str
    items: List[CheckoutItem]

checkouts_collection = db['checkouts']

payment_sessions = {}

class PaymentSessionRequest(BaseModel):
    total: float
    items: List[CheckoutItem]

import socket

def get_local_ip_list():
    ips = []
    try:
        # Get all local IP addresses for the machine
        hostname = socket.gethostname()
        for info in socket.getaddrinfo(hostname, None):
            ip = info[4][0]
            if ':' not in ip and ip not in ips and not ip.startswith('127.'):
                ips.append(ip)
    except:
        pass
    
    # Also add the UDP trick IP as a primary candidate
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(('10.255.255.255', 1))
        udp_ip = s.getsockname()[0]
        if udp_ip not in ips and not udp_ip.startswith('127.'):
            ips.insert(0, udp_ip)
        s.close()
    except:
        pass
    return ips

all_possible_ips = get_local_ip_list()
primary_ip = all_possible_ips[0] if all_possible_ips else '127.0.0.1'

print(f"\n==========================================")
print(f"📡 SERVER DISCOVERY PROTOCOL")
print(f"==========================================")
for ip in all_possible_ips:
    print(f"MOBILE URL: http://{ip}:8000/pay.html")
print(f"==========================================\n")

def get_local_ip():
    return primary_ip

@app.post("/api/payment/create")
async def create_payment_session(payload: PaymentSessionRequest):
    session_id = uuid.uuid4().hex
    payment_sessions[session_id] = {
        "status": "pending",
        "total": payload.total,
        "items": [{
            "id": i.id,
            "name": i.name,
            "price": i.price,
            "quantity": i.quantity
        } for i in payload.items],
        "created_at": datetime.datetime.utcnow().isoformat()
    }
    
    local_ip = get_local_ip()
    mobile_url = f"http://{local_ip}:8000/pay.html?session={session_id}"
    
    return {"session_id": session_id, "mobile_url": mobile_url}

@app.get("/api/payment/status/{session_id}")
async def get_payment_status(session_id: str):
    session = payment_sessions.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"status": session["status"]}

@app.post("/api/payment/confirm/{session_id}")
async def confirm_payment(session_id: str):
    session = payment_sessions.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    session["status"] = "paid"
    return {"message": "Payment confirmed"}

@app.get("/api/payment/info/{session_id}")
async def get_payment_info(session_id: str):
    session = payment_sessions.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"total": session["total"], "items": session["items"]}

@app.post("/api/checkout")
async def checkout(payload: CheckoutPayload):
    total = sum(i.price * i.quantity for i in payload.items)
    
    checkout_record = {
        "user_email": payload.user_email,
        "items": [{
            "id": i.id,
            "name": i.name,
            "price": i.price,
            "quantity": i.quantity
        } for i in payload.items],
        "total": total,
        "date": datetime.datetime.utcnow().isoformat() + "Z"
    }
    checkouts_collection.insert_one(checkout_record)
    
    # Logic to notify and credit sellers
    for item in payload.items:
        # Find which car collection this item belongs to to find the sellerName
        # Actually, let's check all car collections
        found_part = None
        for col_name in ['lambo_parts', 'porsche_parts', 'ferrari_parts', 'bmw_parts']:
            found_part = db[col_name].find_one({"id": item.id})
            if found_part:
                break
        
        if found_part and "sellerName" in found_part:
            seller_email = found_part.get("sellerEmail") # We should store seller email too
            seller_name = found_part.get("sellerName")
            
            # Update seller balance
            # For simplicity, if we don't have seller email, we use seller name to find them
            # Recommendation: Seller requests should include seller email
            amount_to_credit = item.price * item.quantity
            
            # Find seller by email or name
            seller_filter = {"email": seller_email} if seller_email else {"name": seller_name, "role": "seller"}
            
            # Add notification and update balance
            notification = {
                "id": uuid.uuid4().hex,
                "message": f"Your item '{item.name}' has been sold! ({item.quantity} units)",
                "amount": amount_to_credit,
                "date": datetime.datetime.utcnow().isoformat() + "Z",
                "read": False
            }
            
            users_collection.update_one(
                seller_filter,
                {
                    "$inc": {"balance": amount_to_credit},
                    "$push": {"notifications": notification}
                }
            )
            
            # Update product status to Sold
            db['seller_products'].update_one({"id": item.id}, {"$set": {"status": "Sold"}})
    
    return {"message": f"Successfully processed checkout for ${total}. Thank you for your purchase!"}

@app.get("/api/seller/dashboard/{email}")
async def get_seller_dashboard(email: str):
    user = users_collection.find_one({"email": email, "role": "seller"})
    if not user:
        raise HTTPException(status_code=404, detail="Seller not found")
    
    # Fetch seller's products
    products = list(db['seller_products'].find({"sellerEmail": email}, {"_id": 0}))
    
    return {
        "balance": user.get("balance", 0.0),
        "notifications": user.get("notifications", [])[::-1],
        "products": products[::-1] # Newest first
    }

@app.post("/api/seller/notifications/read/{email}/{notif_id}")
async def mark_notification_read(email: str, notif_id: str):
    users_collection.update_one(
        {"email": email, "notifications.id": notif_id},
        {"$set": {"notifications.$.read": True}}
    )
    return {"message": "Notification marked as read"}

@app.get("/api/admin/checkouts")
async def get_checkouts():
    # Return all checkouts, sorted roughly by date string descending
    checkouts = list(checkouts_collection.find({}, {"_id": 0}).sort("date", -1))
    return {"checkouts": checkouts}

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
    sellerEmail: str = Form(...), # Added seller email
    price: float = Form(...),
    carModel: str = Form(...),
    file: UploadFile = File(...)
):
    # Save physical file to disk
    os.makedirs("uploads", exist_ok=True)
    file_ext = file.filename.split(".")[-1]
    unique_filename = f"{uuid.uuid4().hex}.{file_ext}"
    file_path = f"uploads/{unique_filename}"
    
    with open(file_path, "wb") as buffer:
        buffer.write(await file.read())

    # Save details to DB, linking internal relative path (so frontend can load it anywhere safely)
    # Save details to DB, linking internal relative path
    req_dict = {
        "id": uuid.uuid4().hex,
        "partName": partName,
        "sellerName": sellerName,
        "sellerEmail": sellerEmail,
        "price": price,
        "carModel": carModel,
        "image": f"/{file_path}",
        "status": "Pending Approval",
        "date": datetime.datetime.utcnow().isoformat() + "Z"
    }
    
    seller_requests_collection.insert_one(req_dict)
    
    # Also add to a general 'seller_products' tracker for the seller to see their own products
    db['seller_products'].insert_one(req_dict.copy())
    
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
        
    part = {
        "id": req_doc["id"],
        "name": req_doc["partName"],
        "price": req_doc["price"],
        "image": req_doc["image"],
        "sellerName": req_doc.get("sellerName", "Unknown"),
        "sellerEmail": req_doc.get("sellerEmail", ""), # Added
        "carModel": req_doc.get("carModel", "unknown")
    }

    if payload.action == 'inspect':
        db['investigation_table'].insert_one(part)
        db['seller_products'].update_one({"id": req_id}, {"$set": {"status": "Under Inspection"}})
    elif payload.action == 'approve':
        car_model = req_doc.get("carModel")
        part_cleaned = { 
            "id": part["id"], 
            "name": part["name"], 
            "price": part["price"], 
            "image": part["image"],
            "sellerName": part["sellerName"],
            "sellerEmail": part["sellerEmail"]
        }
        if car_model == "lambo":
            lambo_parts_collection.insert_one(part_cleaned)
        elif car_model == "ferrari":
            db['ferrari_parts'].insert_one(part_cleaned)
        elif car_model == "porsche":
            db['porsche_parts'].insert_one(part_cleaned)
        elif car_model == "bmw":
            db['bmw_parts'].insert_one(part_cleaned)
        
        db['seller_products'].update_one({"id": req_id}, {"$set": {"status": "Approved"}})
    elif payload.action == 'deny':
        db['seller_products'].update_one({"id": req_id}, {"$set": {"status": "Rejected"}})
            
    seller_requests_collection.delete_one({"id": req_id})
    return {"message": f"Request {payload.action}d"}

@app.get("/api/admin/inspections")
async def get_inspections():
    requests = list(db['investigation_table'].find({}, {"_id": 0}))
    return {"inspections": requests}

@app.post("/api/admin/inspect-action/{req_id}")
async def action_inspect_request(req_id: str, payload: ActionRequest):
    req_doc = db['investigation_table'].find_one({"id": req_id})
    if not req_doc:
        raise HTTPException(status_code=404, detail="Inspection item not found")
        
    if payload.action == 'approve':
        car_model = req_doc.get("carModel")
        part_cleaned = { 
            "id": req_doc["id"], 
            "name": req_doc["name"], 
            "price": req_doc["price"], 
            "image": req_doc["image"],
            "sellerName": req_doc.get("sellerName", "Unknown"),
            "sellerEmail": req_doc.get("sellerEmail", "")
        }
        if car_model == "lambo":
            lambo_parts_collection.insert_one(part_cleaned)
        elif car_model == "ferrari":
            db['ferrari_parts'].insert_one(part_cleaned)
        elif car_model == "porsche":
            db['porsche_parts'].insert_one(part_cleaned)
        elif car_model == "bmw":
            db['bmw_parts'].insert_one(part_cleaned)
        
        db['seller_products'].update_one({"id": req_id}, {"$set": {"status": "Approved"}})
    elif payload.action == 'deny':
        db['seller_products'].update_one({"id": req_id}, {"$set": {"status": "Rejected"}})
            
    db['investigation_table'].delete_one({"id": req_id})
    return {"message": f"Inspection item {payload.action}d"}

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
        "password": hashed_pw,
        "role": user.role,
        "balance": 0.0,
        "notifications": [],
        "created_at": datetime.datetime.utcnow().isoformat() + "Z"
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
        "avatar": existing_user.get("avatar", ""),
        "role": existing_user.get("role", "customer")
    }

app.mount("/", StaticFiles(directory=".", html=True), name="static")

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
