# MMAS INTERNATIONAL LIMITED E-Commerce Platform

A professional, scalable e-commerce platform for MMAS INTERNATIONAL LIMITED - specialists in door locks and security hardware.

## 🎯 Features

### Customer Features
- **Product Catalog**: Browse products by categories (Smart Locks, Padlocks, Deadbolts, Door Handles)
- **Product Details**: View detailed product information with multiple images, specifications, warranty info
- **Shopping Cart**: Add items, update quantities, remove products
- **Secure Checkout**: Customer information form with manual M-Pesa Paybill payment
- **Order Tracking**: Track orders by Order ID
- **Email Notifications**: Automatic order confirmation emails

### Admin Features
- **Secure Authentication**: JWT-based admin login
- **Dashboard**: Real-time stats (products, orders, low stock alerts, revenue)
- **Product Management**: Full CRUD operations with multi-image support
- **Inventory Monitoring**: Real-time stock tracking with automatic updates
- **Order Management**: View and update order status (Pending → Paid → Shipped → Delivered)
- **Sales Reports**: Daily, weekly, monthly reports with CSV export
- **Email Alerts**: Low stock notifications to admin

## 🎨 Design

- **Color Scheme**: Gold (#D4AF37), Black (#0A0A0A), White
- **Typography**: Tenor Sans (headings), Plus Jakarta Sans (body text)
- **Style**: Premium corporate aesthetic with accessible pricing feel

## 🚀 Getting Started

### Admin Access
- **URL**: `/admin/login`
- There is no default admin account. Create the first one with:
  `ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='<12+ chars>' python scripts/init_db.py`
- Further admins can only be created by a logged-in admin (`POST /api/admin/create`).
- If the old `admin@mmas.com` / `admin123` account exists in any database, delete it or change its password.

### Required backend environment
- `MONGO_URL`, `DB_NAME`
- `JWT_SECRET`: random, at least 32 characters. The server refuses to start without it.
- `CORS_ORIGINS`: the frontend origin(s), comma-separated.
- Optional: `RESEND_API_KEY`, `SENDER_EMAIL`, `PAYBILL_NUMBER`, `ACCESS_TOKEN_TTL_HOURS` (default 12).

### Payment Information
**M-Pesa Paybill:**
- Paybill Number: `523456`
- Account Number: Your Order ID
- Customers receive payment instructions via email after placing orders

## 📦 Sample Products

The platform comes pre-loaded with 6 sample products:
1. Yale Smart Lock Pro - KES 25,000
2. Heavy Duty Steel Padlock - KES 2,500
3. Premium Brass Door Handle Set - KES 8,500
4. Security Deadbolt Lock - KES 6,500
5. Biometric Smart Lock - KES 35,000
6. Weatherproof Outdoor Padlock - KES 3,500

## 🔧 Technical Stack

- **Frontend**: React 19, Vite, React Router, Tailwind CSS, Shadcn UI, Sonner (toasts)
- **Backend**: FastAPI, Python 3.11
- **Database**: MongoDB
- **Authentication**: JWT (JSON Web Tokens)
- **Email**: Resend API integration

## 📊 Admin Dashboard Stats

- Total Products Count
- Total Orders Placed
- Low Stock Alerts
- Total Revenue (KES)
- Recent Orders List

## 🛍️ Customer Shopping Flow

1. **Browse Products**: Visit homepage or shop page
2. **Select Product**: Click on any product to view details
3. **Add to Cart**: Choose quantity and add to cart
4. **Checkout**: Fill in delivery information
5. **Payment**: Receive M-Pesa Paybill instructions
6. **Confirmation**: Get order confirmation email with Order ID
7. **Track Order**: Use Order ID to track status

## 🔐 Security Features

- JWT-based admin authentication
- Password hashing with bcrypt
- Protected admin routes
- Input validation and sanitization
- CORS configuration for secure API access

## 📧 Email Integration

The platform uses Resend for email notifications:
- Order confirmation emails to customers
- Low stock alerts to admin
- Order status update notifications

**Note**: Email functionality requires a valid Resend API key in `/app/backend/.env`

## 🗄️ Database Collections

- **admins**: Admin user accounts
- **products**: Product catalog
- **categories**: Product categories
- **orders**: Customer orders
- **stock_history**: Inventory movement logs

## 📱 Responsive Design

Fully responsive design optimized for:
- Desktop (1920px+)
- Tablet (768px - 1024px)
- Mobile (320px - 767px)

## 🔄 Inventory Management

- Automatic stock deduction on order placement
- Low stock threshold alerts (configurable per product)
- Stock history tracking
- Manual stock adjustments by admin

## 📈 Reporting Features

- Daily sales reports
- Weekly sales reports
- Monthly sales reports
- CSV export for all periods
- Order-level details in reports

## 🎯 Order Status Flow

1. **Pending**: Order placed, awaiting payment
2. **Paid**: Payment confirmed
3. **Shipped**: Order dispatched
4. **Delivered**: Order received by customer
5. **Cancelled**: Order cancelled (optional)

## 🚦 Testing

All features have been comprehensively tested:
- ✅ 100% Backend API tests passed (19/19)
- ✅ 100% Frontend UI tests passed
- ✅ 100% Integration tests passed
- ✅ Responsive design verified

## 📝 Notes

- Payment is manual (no payment gateway integration)
- Customers provide M-Pesa transaction code via email
- Admin manually updates order status after payment verification
- Email functionality is optional (will skip if API key not configured)

## 🌐 Production Deployment

Before deploying to production:
1. Update `JWT_SECRET` in `/app/backend/.env`
2. Add valid `RESEND_API_KEY` for email notifications
3. Update `SENDER_EMAIL` to your verified domain
4. Change default admin password
5. Configure proper CORS origins

## 📞 Support

For any issues or questions about the MMAS International platform, contact the admin at the registered email address.

---

**Built with ❤️ for MMAS INTERNATIONAL LIMITED**  
*Home of Quality House Fittings*
