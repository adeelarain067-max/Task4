# Task 2 — Online Food Ordering Website
**Rhombix Technologies Internship — Web Development (Month 4)**

A full-stack food ordering system where customers can browse/search the menu, manage a cart, checkout with delivery details, and track their orders — while admins manage the menu and track all orders from a dashboard.

## Tech Stack
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT auth, Multer (image upload)
- **Frontend:** HTML, CSS, JavaScript (vanilla), cart persisted with localStorage

## Features
- Browse & search menu with category filters
- Customer registration/login (JWT)
- Add to cart, adjust quantities, remove items
- Checkout with delivery address & phone → creates a real-time order
- "My Orders" page showing order history and live status
- Admin dashboard: add/edit/delete menu items (with image upload)
- Admin dashboard: track all orders and update their status (Pending → Confirmed → Preparing → Out for Delivery → Delivered)
- Form validation & authentication throughout
- Fully responsive design

## Folder Structure
```
Task2_Food_Ordering/
├── backend/
│   ├── config/db.js
│   ├── models/         # User, MenuItem, Order
│   ├── middleware/     # auth (JWT), upload (multer)
│   ├── routes/         # authRoutes, menuRoutes, orderRoutes
│   ├── uploads/
│   ├── server.js
│   ├── seed.js         # creates default admin + sample menu items
│   └── .env.example
└── frontend/
    ├── index.html       # browse & search menu
    ├── cart.html        # cart + checkout
    ├── orders.html       # customer order history
    ├── login.html / register.html
    ├── css/, js/
    └── admin/
        ├── login.html
        ├── dashboard.html
        └── css/, js/
```

## Setup & Run Instructions

### 1. Prerequisites
- Node.js installed (v16+)
- MongoDB running locally (`mongod`) OR a MongoDB Atlas connection string

### 2. Backend Setup
```bash
cd Task2_Food_Ordering/backend
npm install
copy .env.example .env      # on Windows (PowerShell: cp .env.example .env)
```
Open `.env` and set:
```
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/food_ordering
JWT_SECRET=any_long_random_string
ADMIN_EMAIL=admin@rhombixfood.com
ADMIN_PASSWORD=Admin@123
```
Seed the admin account + sample menu items (run once):
```bash
npm run seed
```
Start the backend server:
```bash
npm start
```
The API will run on **http://localhost:5001** (a different port than Task 1, so both can run at once)

### 3. Frontend Setup
No build step needed — it's plain HTML/CSS/JS.
- Open `frontend/index.html` in your browser, **or**
- Serve it with a static server (e.g. VS Code "Live Server" extension).

### 4. Using the App
- Browse the menu, search or filter by category.
- Register a customer account (or log in), add items to your cart.
- Go to Cart → enter your delivery address & phone → Place Order.
- View your order and its live status under "My Orders".
- Log into `admin/login.html` with the seeded admin credentials to add/edit menu items and update order statuses from **Track Orders**.

## Notes
- If your backend runs on a different port/host, update `API_BASE` at the top of each JS file in `frontend/js/` and `frontend/admin/js/`.
- Uploaded images are stored in `backend/uploads/` and served at `/uploads/<filename>`.
