# Last-Minute Life Saver

Last-Minute Life Saver is an AI-powered productivity companion that helps users plan, prioritize, and finish tasks before deadlines are missed.

## Features
- Authentication flows with login, register, logout, and protected routing
- Dashboard with stats, task lists, and AI-driven recommendations
- Task management with create, edit, delete, complete, search, filters, and deadlines
- AI endpoints for prioritization, scheduling, reminders, and coaching
- Calendar-style planning view and analytics dashboard
- Dockerized frontend/backend and Cloud Run deployment structure

## Tech Stack
- Frontend: React + Vite + Tailwind CSS
- Backend: FastAPI + Python
- Database: Firebase Firestore
- Authentication: Firebase Authentication
- AI: Google Gemini API
- Deployment: Docker + Google Cloud Run

## Project Structure
- frontend/
- backend/
- docker/
- docs/
- .github/workflows/
- docker-compose.yml
- README.md
- .gitignore
- setup.sh

## Installation
1. Clone the repository
2. Install Python dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```
3. Install frontend dependencies:
   ```bash
   cd frontend && npm install
   ```
4. Create backend/.env from backend/.env.example and set your credentials

## Environment Setup
- Set GEMINI_API_KEY
- Set FIREBASE_CREDENTIALS_PATH if using a service account JSON

## Firebase Setup
1. Create a Firebase project
2. Enable Firestore and Authentication
3. Download a service account JSON and place it in the project root
4. Point FIREBASE_CREDENTIALS_PATH to it

## Gemini Setup
1. Create a Google AI Studio project
2. Generate an API key
3. Set GEMINI_API_KEY in backend/.env

## Running Locally
```bash
cd backend
uvicorn app.main:app --reload
```

In another terminal:
```bash
cd frontend
npm run dev
```

Or run with Docker:
```bash
docker-compose up --build
```

## Deployment to Google Cloud
```bash
gcloud builds submit --tag gcr.io/<project-id>/last-minute-life-saver
```

## API Documentation
- Swagger UI: http://localhost:8000/docs
- Redoc: http://localhost:8000/redoc

## Screenshots
- Placeholder: Add screenshots to docs/
