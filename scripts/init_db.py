import asyncio
import sys

from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path
import bcrypt
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).resolve().parent.parent / 'backend'
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

async def init_database():
    print("Initializing MMAS International Database...")
    
    # Create the first admin from ADMIN_EMAIL / ADMIN_PASSWORD (no default
    # password: a well-known one would let anyone into the admin portal).
    admin_email = os.environ.get('ADMIN_EMAIL', '').strip()
    admin_password = os.environ.get('ADMIN_PASSWORD', '')
    if not admin_email or len(admin_password) < 12:
        sys.exit("Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) before running this script.")
    existing_admin = await db.admins.find_one({"email": admin_email})
    if not existing_admin:
        admin = {
            "admin_id": str(uuid.uuid4()),
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.admins.insert_one(admin)
        print(f"✓ Created admin: {admin_email}")
    else:
        print("✓ Admin already exists")
    
    # Create categories
    categories = [
        {
            "category_id": str(uuid.uuid4()),
            "name": "Smart Locks",
            "slug": "smart-locks",
            "image_url": "https://images.pexels.com/photos/7522609/pexels-photo-7522609.jpeg",
            "description": "Advanced electronic door locks with keyless entry"
        },
        {
            "category_id": str(uuid.uuid4()),
            "name": "Padlocks",
            "slug": "padlocks",
            "image_url": "https://images.unsplash.com/photo-1765568183720-a8a5e50b6086?crop=entropy&cs=srgb&fm=jpg&q=85",
            "description": "Heavy-duty padlocks for maximum security"
        },
        {
            "category_id": str(uuid.uuid4()),
            "name": "Door Handles",
            "slug": "door-handles",
            "image_url": "https://images.pexels.com/photos/34968702/pexels-photo-34968702.jpeg",
            "description": "Premium door handles and lever sets"
        },
        {
            "category_id": str(uuid.uuid4()),
            "name": "Deadbolts",
            "slug": "deadbolts",
            "image_url": "https://images.unsplash.com/photo-1556959162-8e0f44c2a778?crop=entropy&cs=srgb&fm=jpg&q=85",
            "description": "High-security deadbolt locks"
        }
    ]
    
    existing_categories = await db.categories.count_documents({})
    if existing_categories == 0:
        await db.categories.insert_many(categories)
        print(f"✓ Created {len(categories)} categories")
    else:
        print("✓ Categories already exist")
    
    # Create sample products
    sample_products = [
        {
            "product_id": str(uuid.uuid4()),
            "name": "Yale Smart Lock Pro",
            "description": "Advanced smart lock with fingerprint recognition, keypad entry, and smartphone control. Perfect for modern homes and offices.",
            "price": 25000,
            "sku": "YSL-PRO-001",
            "category": "Smart Locks",
            "images": [
                {"url": "https://images.pexels.com/photos/7522609/pexels-photo-7522609.jpeg", "alt": "Yale Smart Lock Pro"},
                {"url": "https://images.unsplash.com/photo-1604242692903-4b3939f2c3d6?crop=entropy&cs=srgb&fm=jpg&q=85", "alt": "Smart Lock Detail"}
            ],
            "stock": 50,
            "low_stock_threshold": 10,
            "warranty": "2 years manufacturer warranty",
            "specifications": {
                "Material": "Stainless Steel",
                "Battery": "4 AA batteries",
                "Dimensions": "70mm x 150mm x 35mm",
                "Weight": "800g"
            },
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "product_id": str(uuid.uuid4()),
            "name": "Heavy Duty Steel Padlock",
            "description": "Industrial-grade hardened steel padlock with weather-resistant coating. Ideal for gates, sheds, and storage units.",
            "price": 2500,
            "sku": "HDL-STL-002",
            "category": "Padlocks",
            "images": [
                {"url": "https://images.unsplash.com/photo-1765568183720-a8a5e50b6086?crop=entropy&cs=srgb&fm=jpg&q=85", "alt": "Heavy Duty Padlock"}
            ],
            "stock": 200,
            "low_stock_threshold": 20,
            "warranty": "1 year warranty",
            "specifications": {
                "Material": "Hardened Steel",
                "Shackle Diameter": "10mm",
                "Body Size": "50mm x 65mm",
                "Weight": "350g"
            },
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "product_id": str(uuid.uuid4()),
            "name": "Premium Brass Door Handle Set",
            "description": "Elegant brass door handle with antique finish. Includes matching lock mechanism and all mounting hardware.",
            "price": 8500,
            "sku": "BRS-HDL-003",
            "category": "Door Handles",
            "images": [
                {"url": "https://images.pexels.com/photos/34968702/pexels-photo-34968702.jpeg", "alt": "Brass Door Handle"}
            ],
            "stock": 75,
            "low_stock_threshold": 15,
            "warranty": "3 years warranty",
            "specifications": {
                "Material": "Solid Brass",
                "Finish": "Antique Bronze",
                "Length": "120mm",
                "Weight": "450g per handle"
            },
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "product_id": str(uuid.uuid4()),
            "name": "Security Deadbolt Lock",
            "description": "High-security grade deadbolt with anti-drill plates and pick-resistant cylinder. Suitable for main entry doors.",
            "price": 6500,
            "sku": "SEC-DBL-004",
            "category": "Deadbolts",
            "images": [
                {"url": "https://images.unsplash.com/photo-1556959162-8e0f44c2a778?crop=entropy&cs=srgb&fm=jpg&q=85", "alt": "Security Deadbolt"}
            ],
            "stock": 120,
            "low_stock_threshold": 15,
            "warranty": "5 years warranty",
            "specifications": {
                "Material": "Solid Steel",
                "Grade": "Grade 1 Security",
                "Bolt Throw": "25mm",
                "Cylinder": "Pick-resistant 6-pin"
            },
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "product_id": str(uuid.uuid4()),
            "name": "Biometric Smart Lock",
            "description": "Next-generation smart lock with fingerprint scanner, RFID cards, and mobile app control. Battery backup included.",
            "price": 35000,
            "sku": "BIO-SML-005",
            "category": "Smart Locks",
            "images": [
                {"url": "https://images.pexels.com/photos/7522609/pexels-photo-7522609.jpeg", "alt": "Biometric Smart Lock"}
            ],
            "stock": 30,
            "low_stock_threshold": 5,
            "warranty": "2 years comprehensive warranty",
            "specifications": {
                "Material": "Zinc Alloy + Stainless Steel",
                "Fingerprint Capacity": "100 fingerprints",
                "RFID Cards": "Up to 50 cards",
                "Battery": "8 AA batteries"
            },
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "product_id": str(uuid.uuid4()),
            "name": "Weatherproof Outdoor Padlock",
            "description": "Marine-grade stainless steel padlock with laminated body. Perfect for outdoor applications in harsh weather.",
            "price": 3500,
            "sku": "WTH-PDL-006",
            "category": "Padlocks",
            "images": [
                {"url": "https://images.unsplash.com/photo-1765568183720-a8a5e50b6086?crop=entropy&cs=srgb&fm=jpg&q=85", "alt": "Weatherproof Padlock"}
            ],
            "stock": 150,
            "low_stock_threshold": 25,
            "warranty": "2 years rust-free warranty",
            "specifications": {
                "Material": "Marine-grade Stainless Steel",
                "Water Resistance": "IP67",
                "Shackle": "12mm hardened steel",
                "Body Size": "60mm x 70mm"
            },
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    existing_products = await db.products.count_documents({})
    if existing_products == 0:
        await db.products.insert_many(sample_products)
        print(f"✓ Created {len(sample_products)} sample products")
    else:
        print("✓ Products already exist")
    
    print("\n✓ Database initialization complete!")
    print(f"\nYou can now log in to the admin portal as {admin_email}.")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(init_database())
