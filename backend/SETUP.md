# Backend Setup Guide

## Prerequisites

- Python 3.11+
- PostgreSQL 15+ with PostGIS extension
- pip or uv package manager

## Installation

### 1. Clone and Navigate

```bash
cd c:\Users\alejandro\Downloads\Kiroween\backend
```

### 2. Set Up Python Environment

```bash
# Using venv
python -m venv venv
venv\Scripts\activate

# Or using uv (recommended)
uv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 3. Install Dependencies

```bash
# Using pip
pip install -r requirements.txt

# Or using uv
uv sync
```

### 4. Set Up PostgreSQL Database

#### Install PostgreSQL with PostGIS

Download and install PostgreSQL 15+ from https://www.postgresql.org/download/

During installation, enable PostGIS extension or install it separately.

#### Create Database

```bash
# Open PostgreSQL shell
psql -U postgres

# Create database
CREATE DATABASE necrolink;

# Create extension
CREATE EXTENSION IF NOT EXISTS postgis;

# Create user (optional, for security)
CREATE USER necrolink WITH PASSWORD 'your_secure_password';

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE necrolink TO necrolink;
GRANT ALL ON SCHEMA public TO necrolink;

# Exit
\q
```

### 5. Configure Environment Variables

Create a `.env` file in the backend directory:

```env
# Application
APP_NAME=NECROLINK API
APP_VERSION=1.0.0
DEBUG=True
API_V1_PREFIX=/api/v1

# Database
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=necrolink

# AI Provider (optional - for enhanced functionality)
AI_PROVIDER=openai
OPENAI_API_KEY=your_openai_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key
AI_MODEL=gpt-4o-mini

# Authentication
SECRET_KEY=your-super-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

### 6. Run Database Migrations

```bash
# Create initial migration
alembic revision --autogenerate -m "Initial migration"

# Apply migrations
alembic upgrade head
```

### 7. Start the Server

```bash
# Development with auto-reload
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Production
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### 8. Verify Installation

Visit http://localhost:8000/docs to see the API documentation.

Test the health endpoint:

```bash
curl http://localhost:8000/health
```

Expected response:
```json
{
  "status": "healthy",
  "version": "1.0.0"
}
```

## Testing

```bash
# Run all tests
pytest

# Run specific test file
pytest tests/test_auth.py

# Run with coverage
pytest --cov=app --cov-report=html

# Lint
ruff check app/

# Format
ruff format app/
```

## Environment Variables Reference

| Variable | Description | Default |
|----------|-------------|---------|
| `APP_NAME` | Application name | "NECROLINK API" |
| `APP_VERSION` | Application version | "1.0.0" |
| `DEBUG` | Enable debug mode | False |
| `API_V1_PREFIX` | API route prefix | "/api/v1" |
| `DB_USER` | PostgreSQL username | "postgres" |
| `DB_PASSWORD` | PostgreSQL password | "postgres" |
| `DB_HOST` | PostgreSQL host | "localhost" |
| `DB_PORT` | PostgreSQL port | 5432 |
| `DB_NAME` | Database name | "necrolink" |
| `AI_PROVIDER` | AI provider (openai/anthropic) | "openai" |
| `OPENAI_API_KEY` | OpenAI API key | None |
| `ANTHROPIC_API_KEY` | Anthropic API key | None |
| `AI_MODEL` | AI model to use | "gpt-4o-mini" |
| `SECRET_KEY` | JWT signing secret | Required |
| `ALGORITHM` | JWT algorithm | "HS256" |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token expiry time | 30 |
| `CORS_ORIGINS` | Allowed CORS origins | localhost:5173 |

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/refresh-token` - Refresh access token
- `GET /api/v1/auth/me` - Get current user profile

### Incidents
- `GET /api/v1/incidents` - List incidents
- `POST /api/v1/incidents` - Create incident
- `GET /api/v1/incidents/{id}` - Get incident details
- `PUT /api/v1/incidents/{id}` - Update incident
- `DELETE /api/v1/incidents/{id}` - Delete incident
- `POST /api/v1/incidents/{id}/confirm` - Confirm incident
- `GET /api/v1/incidents/stats` - Get incident statistics

### Reports
- `GET /api/v1/reports` - List reports
- `POST /api/v1/reports` - Create report
- `GET /api/v1/reports/{id}` - Get report details
- `PUT /api/v1/reports/{id}` - Update report
- `DELETE /api/v1/reports/{id}` - Delete report

### Sync
- `GET /api/v1/sync/queue` - Get sync queue items
- `POST /api/v1/sync/queue` - Add item to sync queue
- `POST /api/v1/sync/process` - Process sync queue
- `GET /api/v1/sync/server-time` - Get server time
- `POST /api/v1/sync/acknowledge` - Acknowledge sync completion

## Troubleshooting

### Database Connection Issues

If you get "could not connect to server" errors:

1. Ensure PostgreSQL service is running
2. Verify credentials in `.env` file
3. Check that PostGIS extension is enabled

### AI Provider Errors

If AI analysis fails but you want to continue:

1. Leave AI API keys unset - the system will use fallback keyword analysis
2. Or configure a valid API key

### CORS Errors

If frontend can't connect to backend:

1. Add frontend URL to `CORS_ORIGINS` in `.env`
2. For development, ensure you're using the correct port

### Migration Issues

If Alembic migrations fail:

1. Ensure database is created first: `CREATE DATABASE necrolink;`
2. Ensure PostGIS extension exists: `CREATE EXTENSION IF NOT EXISTS postgis;`
3. Try manual migration: `alembic upgrade head`
