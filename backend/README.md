# NECROLINK Backend API

FastAPI-based backend for the NECROLINK emergency coordination platform.

## Features

- **Real-time incident management** - Create, read, update, and confirm emergency incidents
- **AI-powered analysis** - Automatic priority classification and category detection
- **User authentication** - JWT-based authentication with refresh tokens
- **Offline-first sync** - Sync queue for offline incident reporting
- **PostGIS support** - Geospatial queries for location-based filtering
- **Report management** - Multi-media incident reports with AI classification

## Installation

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration
```

## Database Setup

```bash
# Create PostgreSQL database
createdb necrolink

# Install PostGIS extension
psql -d necrolink -c "CREATE EXTENSION IF NOT EXISTS postgis;"

# Run migrations
alembic upgrade head
```

## Running the Server

```bash
# Development with auto-reload
uvicorn app.main:app --reload --host 0.0.0.0 --port 8001

# Production
uvicorn app.main:app --host 0.0.0.0 --port 8001
```

## API Documentation

Once the server is running, visit:
- Swagger UI: http://localhost:8001/docs
- ReDoc: http://localhost:8001/redoc

## Environment Variables

```
APP_NAME=NECROLINK API
APP_VERSION=1.0.0
DEBUG=True
API_V1_PREFIX=/api/v1
PORT=8001

# Database
DB_USER=postgres
DB_PASSWORD=your_password_here
DB_HOST=localhost
DB_PORT=5432
DB_NAME=necrolink

# AI Provider (choose one: openai or anthropic)
AI_PROVIDER=openai
OPENAI_API_KEY=your_openai_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key
AI_MODEL=gpt-4o-mini

# Authentication
SECRET_KEY=change_this_secret_key_in_production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS
CORS_ORIGINS=["http://localhost:5173"]
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/refresh-token` - Refresh access token
- `GET /api/v1/auth/me` - Get current user profile

### Incidents
- `GET /api/v1/incidents` - List incidents with filters
- `POST /api/v1/incidents` - Create new incident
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

## Development

```bash
# Run tests
pytest

# Run linter
ruff check app/

# Format code
ruff format app/
```
