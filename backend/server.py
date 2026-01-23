from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import asyncio
import resend

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_SECRET = os.environ.get('JWT_SECRET', 'change_this_secret')
JWT_ALGORITHM = "HS256"
RESEND_API_KEY = os.environ.get('RESEND_API_KEY')
SENDER_EMAIL = os.environ.get('SENDER_EMAIL', 'onboarding@resend.dev')

if RESEND_API_KEY:
    resend.api_key = RESEND_API_KEY

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ============ MODELS ============

class ProductImage(BaseModel):
    url: str
    alt: str = ""

class Product(BaseModel):
    product_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    price: float
    sku: str
    category: str
    images: List[ProductImage] = []
    stock: int
    low_stock_threshold: int = 10
    warranty: str = ""
    specifications: Dict[str, str] = {}
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductCreate(BaseModel):
    name: str
    description: str
    price: float
    sku: str
    category: str
    images: List[ProductImage] = []
    stock: int
    low_stock_threshold: int = 10
    warranty: str = ""
    specifications: Dict[str, str] = {}

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    stock: Optional[int] = None
    low_stock_threshold: Optional[int] = None
    warranty: Optional[str] = None
    specifications: Optional[Dict[str, str]] = None
    images: Optional[List[ProductImage]] = None

class Category(BaseModel):
    category_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    slug: str
    image_url: str = ""
    description: str = ""

class OrderItem(BaseModel):
    product_id: str
    product_name: str
    quantity: int
    price: float

class CustomerInfo(BaseModel):
    full_name: str
    email: EmailStr
    phone: str
    address: str
    city: str

class Order(BaseModel):
    order_id: str = Field(default_factory=lambda: f"ORD-{uuid.uuid4().hex[:8].upper()}")
    customer_info: CustomerInfo
    items: List[OrderItem]
    total: float
    payment_method: str = "paybill"
    payment_proof: str = ""
    status: str = "Pending"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OrderCreate(BaseModel):
    customer_info: CustomerInfo
    items: List[OrderItem]
    total: float
    payment_method: str = "paybill"

class OrderStatusUpdate(BaseModel):
    status: str
    payment_proof: Optional[str] = None

class Admin(BaseModel):
    admin_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    password_hash: str
    role: str = "admin"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AdminLogin(BaseModel):
    email: EmailStr
    password: str

class AdminCreate(BaseModel):
    email: EmailStr
    password: str

class StockHistory(BaseModel):
    history_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    product_id: str
    action: str
    quantity: int
    previous_stock: int
    new_stock: int
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DashboardStats(BaseModel):
    total_products: int
    total_orders: int
    pending_orders: int
    low_stock_products: int
    total_revenue: float
    recent_orders: List[Order]

class HomepageSettings(BaseModel):
    settings_id: str = "homepage_main"
    hero_title: str
    hero_subtitle: str
    hero_image: str
    hero_button_text: str
    promotional_banner_enabled: bool = False
    promotional_banner_text: str = ""
    promotional_banner_image: str = ""
    feature_1_title: str = "Premium Quality"
    feature_1_text: str = "Only the finest materials and craftsmanship in every product"
    feature_2_title: str = "Warranty Protected"
    feature_2_text: str = "Comprehensive warranty coverage on all products"
    feature_3_title: str = "Expert Support"
    feature_3_text: str = "Dedicated customer service for all your security needs"
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ============ AUTH UTILITIES ============

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(days=7)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_admin(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        admin_email = payload.get("sub")
        if admin_email is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        admin = await db.admins.find_one({"email": admin_email}, {"_id": 0})
        if not admin:
            raise HTTPException(status_code=401, detail="Admin not found")
        return admin
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ============ EMAIL UTILITIES ============

async def send_email(recipient: str, subject: str, html_content: str):
    if not RESEND_API_KEY or RESEND_API_KEY == "your_resend_api_key_here":
        logger.warning(f"Email not sent (no API key): {subject} to {recipient}")
        return {"status": "skipped", "reason": "No API key configured"}
    
    params = {
        "from": SENDER_EMAIL,
        "to": [recipient],
        "subject": subject,
        "html": html_content
    }
    
    try:
        email = await asyncio.to_thread(resend.Emails.send, params)
        logger.info(f"Email sent successfully to {recipient}")
        return {"status": "success", "email_id": email.get("id")}
    except Exception as e:
        logger.error(f"Failed to send email: {str(e)}")
        return {"status": "error", "message": str(e)}

# ============ ADMIN ROUTES ============

@api_router.post("/admin/create")
async def create_admin(admin_data: AdminCreate):
    existing = await db.admins.find_one({"email": admin_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Admin already exists")
    
    admin = Admin(
        email=admin_data.email,
        password_hash=hash_password(admin_data.password)
    )
    
    doc = admin.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.admins.insert_one(doc)
    
    return {"message": "Admin created successfully", "email": admin.email}

@api_router.post("/admin/login")
async def admin_login(login_data: AdminLogin):
    admin = await db.admins.find_one({"email": login_data.email}, {"_id": 0})
    if not admin:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(login_data.password, admin['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_access_token({"sub": admin['email']})
    return {"access_token": token, "token_type": "bearer", "admin": {"email": admin['email'], "role": admin['role']}}

@api_router.get("/admin/verify")
async def verify_admin(admin: dict = Depends(get_current_admin)):
    return {"email": admin['email'], "role": admin['role']}

# ============ PRODUCT ROUTES ============

@api_router.get("/products", response_model=List[Product])
async def get_products(category: Optional[str] = None):
    query = {}
    if category:
        query["category"] = category
    
    products = await db.products.find(query, {"_id": 0}).to_list(1000)
    
    for product in products:
        if isinstance(product.get('created_at'), str):
            product['created_at'] = datetime.fromisoformat(product['created_at'])
        if isinstance(product.get('updated_at'), str):
            product['updated_at'] = datetime.fromisoformat(product['updated_at'])
    
    return products

@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    product = await db.products.find_one({"product_id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    if isinstance(product.get('created_at'), str):
        product['created_at'] = datetime.fromisoformat(product['created_at'])
    if isinstance(product.get('updated_at'), str):
        product['updated_at'] = datetime.fromisoformat(product['updated_at'])
    
    return product

@api_router.post("/products", response_model=Product)
async def create_product(product_data: ProductCreate, admin: dict = Depends(get_current_admin)):
    product = Product(**product_data.model_dump())
    
    doc = product.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    
    await db.products.insert_one(doc)
    return product

@api_router.put("/products/{product_id}", response_model=Product)
async def update_product(product_id: str, update_data: ProductUpdate, admin: dict = Depends(get_current_admin)):
    product = await db.products.find_one({"product_id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    update_dict['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    previous_stock = product.get('stock', 0)
    new_stock = update_dict.get('stock', previous_stock)
    
    await db.products.update_one(
        {"product_id": product_id},
        {"$set": update_dict}
    )
    
    if 'stock' in update_dict and previous_stock != new_stock:
        history = StockHistory(
            product_id=product_id,
            action="manual_update",
            quantity=new_stock - previous_stock,
            previous_stock=previous_stock,
            new_stock=new_stock
        )
        history_doc = history.model_dump()
        history_doc['timestamp'] = history_doc['timestamp'].isoformat()
        await db.stock_history.insert_one(history_doc)
        
        if new_stock <= product.get('low_stock_threshold', 10):
            html = f"""
            <h2>Low Stock Alert</h2>
            <p>Product <strong>{product['name']}</strong> (SKU: {product['sku']}) is running low on stock.</p>
            <p>Current Stock: <strong>{new_stock}</strong></p>
            <p>Threshold: {product.get('low_stock_threshold', 10)}</p>
            """
            await send_email(admin['email'], f"Low Stock Alert: {product['name']}", html)
    
    updated_product = await db.products.find_one({"product_id": product_id}, {"_id": 0})
    if isinstance(updated_product.get('created_at'), str):
        updated_product['created_at'] = datetime.fromisoformat(updated_product['created_at'])
    if isinstance(updated_product.get('updated_at'), str):
        updated_product['updated_at'] = datetime.fromisoformat(updated_product['updated_at'])
    
    return updated_product

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, admin: dict = Depends(get_current_admin)):
    result = await db.products.delete_one({"product_id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted successfully"}

# ============ CATEGORY ROUTES ============

@api_router.get("/categories", response_model=List[Category])
async def get_categories():
    categories = await db.categories.find({}, {"_id": 0}).to_list(100)
    return categories

@api_router.post("/categories", response_model=Category)
async def create_category(category: Category, admin: dict = Depends(get_current_admin)):
    doc = category.model_dump()
    await db.categories.insert_one(doc)
    return category

@api_router.put("/categories/{category_id}", response_model=Category)
async def update_category(category_id: str, category_data: Category, admin: dict = Depends(get_current_admin)):
    existing = await db.categories.find_one({"category_id": category_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Category not found")
    
    doc = category_data.model_dump()
    await db.categories.update_one(
        {"category_id": category_id},
        {"$set": doc}
    )
    return category_data

@api_router.delete("/categories/{category_id}")
async def delete_category(category_id: str, admin: dict = Depends(get_current_admin)):
    result = await db.categories.delete_one({"category_id": category_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    return {"message": "Category deleted successfully"}

# ============ ORDER ROUTES ============

@api_router.post("/orders", response_model=Order)
async def create_order(order_data: OrderCreate):
    order = Order(**order_data.model_dump())
    
    for item in order.items:
        product = await db.products.find_one({"product_id": item.product_id}, {"_id": 0})
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")
        
        if product['stock'] < item.quantity:
            raise HTTPException(status_code=400, detail=f"Insufficient stock for {product['name']}")
        
        new_stock = product['stock'] - item.quantity
        await db.products.update_one(
            {"product_id": item.product_id},
            {"$set": {"stock": new_stock, "updated_at": datetime.now(timezone.utc).isoformat()}}
        )
        
        history = StockHistory(
            product_id=item.product_id,
            action="order_placed",
            quantity=-item.quantity,
            previous_stock=product['stock'],
            new_stock=new_stock
        )
        history_doc = history.model_dump()
        history_doc['timestamp'] = history_doc['timestamp'].isoformat()
        await db.stock_history.insert_one(history_doc)
    
    doc = order.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.orders.insert_one(doc)
    
    html = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #D4AF37; padding: 20px; text-align: center;">
            <h1 style="color: #0A0A0A; margin: 0;">MMAS INTERNATIONAL LIMITED</h1>
            <p style="color: #0A0A0A; margin: 5px 0;">Home of Quality House Fittings</p>
        </div>
        <div style="padding: 30px; background-color: #FFFFFF;">
            <h2 style="color: #0A0A0A;">Order Confirmation</h2>
            <p>Dear {order.customer_info.full_name},</p>
            <p>Thank you for your order! Your order has been received and is being processed.</p>
            
            <div style="background-color: #F9F9F7; padding: 20px; margin: 20px 0; border-left: 3px solid #D4AF37;">
                <h3 style="margin-top: 0;">Order Details</h3>
                <p><strong>Order ID:</strong> {order.order_id}</p>
                <p><strong>Total Amount:</strong> KES {order.total:,.2f}</p>
                <p><strong>Status:</strong> {order.status}</p>
            </div>
            
            <h3>Payment Instructions</h3>
            <div style="background-color: #F0F0EB; padding: 15px; margin: 15px 0;">
                <p><strong>Paybill Number:</strong> 523456</p>
                <p><strong>Account Number:</strong> {order.order_id}</p>
                <p><strong>Amount:</strong> KES {order.total:,.2f}</p>
            </div>
            
            <p>Please complete your payment and reply to this email with your M-Pesa transaction code.</p>
            <p>If you have any questions, please contact us.</p>
            <p>Best regards,<br>MMAS INTERNATIONAL LIMITED</p>
        </div>
        <div style="background-color: #0A0A0A; padding: 20px; text-align: center; color: white;">
            <p style="margin: 0; font-size: 12px;">© 2025 MMAS INTERNATIONAL LIMITED. All rights reserved.</p>
        </div>
    </div>
    """
    
    await send_email(order.customer_info.email, f"Order Confirmation - {order.order_id}", html)
    
    return order

@api_router.get("/orders", response_model=List[Order])
async def get_orders(admin: dict = Depends(get_current_admin)):
    orders = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    
    for order in orders:
        if isinstance(order.get('created_at'), str):
            order['created_at'] = datetime.fromisoformat(order['created_at'])
        if isinstance(order.get('updated_at'), str):
            order['updated_at'] = datetime.fromisoformat(order['updated_at'])
    
    return orders

@api_router.get("/orders/track/{order_id}", response_model=Order)
async def track_order(order_id: str):
    order = await db.orders.find_one({"order_id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if isinstance(order.get('created_at'), str):
        order['created_at'] = datetime.fromisoformat(order['created_at'])
    if isinstance(order.get('updated_at'), str):
        order['updated_at'] = datetime.fromisoformat(order['updated_at'])
    
    return order

@api_router.put("/orders/{order_id}/status")
async def update_order_status(order_id: str, status_update: OrderStatusUpdate, admin: dict = Depends(get_current_admin)):
    order = await db.orders.find_one({"order_id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    update_data = {
        "status": status_update.status,
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    
    if status_update.payment_proof:
        update_data["payment_proof"] = status_update.payment_proof
    
    await db.orders.update_one(
        {"order_id": order_id},
        {"$set": update_data}
    )
    
    html = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #D4AF37; padding: 20px; text-align: center;">
            <h1 style="color: #0A0A0A; margin: 0;">MMAS INTERNATIONAL LIMITED</h1>
        </div>
        <div style="padding: 30px; background-color: #FFFFFF;">
            <h2 style="color: #0A0A0A;">Order Status Update</h2>
            <p>Dear {order['customer_info']['full_name']},</p>
            <p>Your order <strong>{order_id}</strong> status has been updated to: <strong>{status_update.status}</strong></p>
            <p>Thank you for your business!</p>
            <p>Best regards,<br>MMAS INTERNATIONAL LIMITED</p>
        </div>
    </div>
    """
    
    await send_email(order['customer_info']['email'], f"Order Update - {order_id}", html)
    
    return {"message": "Order status updated successfully"}

# ============ ADMIN DASHBOARD ============

@api_router.get("/admin/dashboard", response_model=DashboardStats)
async def get_dashboard_stats(admin: dict = Depends(get_current_admin)):
    total_products = await db.products.count_documents({})
    total_orders = await db.orders.count_documents({})
    pending_orders = await db.orders.count_documents({"status": "Pending"})
    
    products = await db.products.find({}, {"_id": 0}).to_list(1000)
    low_stock_products = sum(1 for p in products if p['stock'] <= p.get('low_stock_threshold', 10))
    
    orders = await db.orders.find({}, {"_id": 0}).to_list(1000)
    total_revenue = sum(order['total'] for order in orders if order.get('status') != 'Cancelled')
    
    recent_orders = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).limit(5).to_list(5)
    for order in recent_orders:
        if isinstance(order.get('created_at'), str):
            order['created_at'] = datetime.fromisoformat(order['created_at'])
        if isinstance(order.get('updated_at'), str):
            order['updated_at'] = datetime.fromisoformat(order['updated_at'])
    
    return DashboardStats(
        total_products=total_products,
        total_orders=total_orders,
        pending_orders=pending_orders,
        low_stock_products=low_stock_products,
        total_revenue=total_revenue,
        recent_orders=recent_orders
    )

@api_router.get("/admin/reports/sales")
async def get_sales_report(period: str = "daily", admin: dict = Depends(get_current_admin)):
    orders = await db.orders.find({}, {"_id": 0}).to_list(1000)
    
    now = datetime.now(timezone.utc)
    
    if period == "daily":
        start_date = now - timedelta(days=1)
    elif period == "weekly":
        start_date = now - timedelta(weeks=1)
    elif period == "monthly":
        start_date = now - timedelta(days=30)
    else:
        start_date = now - timedelta(days=1)
    
    filtered_orders = []
    for order in orders:
        created_at = order['created_at']
        if isinstance(created_at, str):
            created_at = datetime.fromisoformat(created_at)
        if created_at >= start_date:
            filtered_orders.append(order)
    
    total_sales = sum(order['total'] for order in filtered_orders)
    total_orders = len(filtered_orders)
    
    return {
        "period": period,
        "total_orders": total_orders,
        "total_sales": total_sales,
        "orders": filtered_orders
    }

# ============ HEALTH CHECK ============

@api_router.get("/")
async def root():
    return {"message": "MMAS International API", "status": "running"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
