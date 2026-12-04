# NECROLINK Setup Guide

## Prerequisites

- Node.js 20+ (with npm)
- Python 3.11+
- PostgreSQL 18 with PostGIS extension
- npm or uv package manager

## Installation

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend will be available at http://localhost:5173

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your PostgreSQL credentials
```

## Database Setup

### 1. Verify PostgreSQL is Running

```bash
# Check if PostgreSQL is running
Get-Service postgresql-x64-18
```

### 2. Create Database

```bash
# Connect to PostgreSQL
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d postgres

# Create database
CREATE DATABASE necrolink;

# Create extension
CREATE EXTENSION IF NOT EXISTS postgis;

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE necrolink TO postgres;

# Exit
\q
```

### 3. Enable PostGIS Extension

```bash
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d necrolink -c "CREATE EXTENSION IF NOT EXISTS postgis;"
```

### 4. Update Backend Configuration

Edit `backend\.env`:

```env
DB_PASSWORD=your_postgres_password
```

### 5. Run Migrations

```bash
cd backend
alembic upgrade head
```

### 6. Start Backend Server

```bash
cd backend
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend API available at http://localhost:8000

## Environment Variables

### Frontend (.env.example)
```env
VITE_BACKEND_API_URL=http://localhost:8000/api/v1
```

### Backend (.env)
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=necrolink
DB_USER=postgres
DB_PASSWORD=your_password

AI_PROVIDER=openai
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
AI_MODEL=gpt-4o-mini

SECRET_KEY=change_this_in_production
```

## Running the Application

### Development Mode

**Terminal 1 - Backend:**
```bash
cd backend
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Access the application at http://localhost:5173

### Production Build

**Frontend:**
```bash
cd frontend
npm run build
npm run preview
```

**Backend:**
```bash
cd backend
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

## Testing

### Backend Tests

```bash
cd backend
pytest
```

### Frontend Tests

```bash
cd frontend
npm test
```

## API Documentation

After starting the backend, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Troubleshooting

### Database Connection Issues

If you get "could not connect to server" errors:

1. Ensure PostgreSQL service is running
2. Verify credentials in `backend\.env`
3. Check that PostGIS extension is enabled

### CORS Errors

If frontend can't connect to backend:

1. Add frontend URL to `CORS_ORIGINS` in `backend\.env`
2. For development, ensure you're using the correct port

### Build Errors

If frontend build fails:

1. Run `npm install` to ensure dependencies are installed
2. Clear node_modules and reinstall: `rm -rf node_modules && npm install`
3. Check TypeScript version compatibility
