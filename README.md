# Techsnakes Code Climb — Full Stack Game

## Frontend (Next.js)
Node.js project in `myapp/frontend/`

## Backend (FastAPI)
Python project in `myapp/backend/`

## Setup

### Frontend
```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Environment Variables
Frontend: copy `frontend/.env.example` to `frontend/.env.local` and set `NEXT_PUBLIC_API_URL`.

Copy `backend/.env.example` to `backend/.env` and fill in your Supabase credentials and the `ADMIN_PASSWORD`.
