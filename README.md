# Air News

React + Vite frontend with an Express + MongoDB API.

## Requirements
- Node.js 20.19+ or 22.12+
- MongoDB connection string (MongoDB Atlas or local MongoDB)

## Setup

### 1. Backend
Open a terminal in the project root:

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and set your own MongoDB connection string:

```env
MONGO_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@YOUR_CLUSTER/air_news
PORT=5000
```

Start the API:

```bash
npm start
```

The API health endpoint is `http://localhost:5000/health`.

### 2. Frontend
Open a second terminal in the project root:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

The frontend reads the API base URL from `VITE_API_URL`; it defaults to `http://localhost:5000`.
For deployment, set `VITE_API_URL` to your deployed backend URL.

## Images
- Uploaded images are stored in `backend/public/images`.
- Posts may also use direct HTTPS image URLs.
- If a post image is missing or unavailable, the frontend shows a remote Unsplash fallback image.

## Demo data
If your MongoDB database is empty, you can optionally run:

```bash
cd backend
node seed.js
```

**Warning:** the seed script clears the existing posts collection before inserting demo data. Back up your data before running it.
