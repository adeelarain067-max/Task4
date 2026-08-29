# Task 1 — Blogging Platform with Admin Panel
**Rhombix Technologies Internship — Web Development (Month 4)**

A full-stack blogging platform where visitors can read, search, filter and comment on posts, and admins can log in to create, edit and manage posts and comments through a rich text editor.

## Tech Stack
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT auth, Multer (image upload)
- **Frontend:** HTML, CSS, JavaScript (vanilla), Quill.js (rich text editor, via CDN)

## Features
- Public blog homepage with search (title/content/tags) and category filtering + pagination
- Single post page with view counter and comments
- Anyone can post a comment (no login required)
- Admin login (JWT protected)
- Admin dashboard: create / edit / delete posts with a rich text editor and cover image upload
- Admin can moderate (delete) comments
- Secure admin-only routes on the backend

## Folder Structure
```
Task1_Blogging_Platform/
├── backend/            # Node/Express/MongoDB API
│   ├── config/db.js
│   ├── models/         # User, Post, Comment
│   ├── middleware/     # auth (JWT), upload (multer)
│   ├── routes/         # authRoutes, postRoutes, commentRoutes
│   ├── uploads/        # uploaded cover images
│   ├── server.js
│   ├── seed.js         # creates the default admin account
│   └── .env.example
└── frontend/           # Plain HTML/CSS/JS
    ├── index.html       # blog homepage
    ├── post.html        # single post + comments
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
cd Task1_Blogging_Platform/backend
npm install
copy .env.example .env      # on Windows (PowerShell: cp .env.example .env)
```
Open `.env` and set:
```
MONGO_URI=mongodb://127.0.0.1:27017/blogging_platform
JWT_SECRET=any_long_random_string
ADMIN_EMAIL=admin@rhombix.com
ADMIN_PASSWORD=Admin@123
```
Create the admin account (run once):
```bash
npm run seed
```
Start the backend server:
```bash
npm start
```
The API will run on **http://localhost:5000**

### 3. Frontend Setup
No build step needed — it's plain HTML/CSS/JS.
- Open `frontend/index.html` directly in your browser, **or**
- Serve it with a simple static server (recommended so relative paths behave consistently), e.g. using VS Code's "Live Server" extension.

### 4. Using the App
- Visit the homepage to browse, search and filter posts.
- Click a post to read it and leave a comment.
- Go to **Admin Login** (`admin/login.html`) and log in with the credentials from your `.env`.
- From the dashboard, click **+ New Post** to write a post with the rich text editor, add a category, tags and a cover image.
- Manage comments from the **Manage Comments** tab.

## Notes
- If your backend runs on a different port/host, update `API_BASE` at the top of each JS file in `frontend/js/` and `frontend/admin/js/`.
- Uploaded images are stored in `backend/uploads/` and served at `/uploads/<filename>`.
