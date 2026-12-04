# PostgreSQL Setup Guide for NECROLINK

## Current PostgreSQL Status

| Item | Status | Value |
|------|--------|-------|
| PostgreSQL Version | ✓ Installed | PostgreSQL 18 |
| Service Status | ✓ Running | postgresql-x64-18 |
| Port | ✓ Listening | 5432 |
| Host | ✓ Accessible | localhost (::1, 127.0.0.1) |

## What's Needed

**To complete PostgreSQL setup, please provide:**
1. Your PostgreSQL administrator password (for `postgres` user)

**Once you provide the password, we will:**
1. Verify PostgreSQL connection
2. Create the `necrolink` database if needed
3. Enable PostGIS extension
4. Update the `.env` file with your credentials
5. Run Alembic migrations

## Step-by-Step Manual Setup (if preferred)

### 1. Verify PostgreSQL Connection (Command Prompt/PowerShell)

```cmd
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -p 5432
```

Enter your PostgreSQL password when prompted.

### 2. Create Database

```sql
CREATE DATABASE necrolink;
GRANT ALL PRIVILEGES ON DATABASE necrolink TO postgres;
\q
```

### 3. Enable PostGIS Extension

```cmd
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -p 5432 -d necrolink
```

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
\q
```

### 4. Update Backend `.env` File

Edit `backend\.env` and set your PostgreSQL password:

```env
DB_PASSWORD=your_actual_postgres_password
```

### 5. Run Migrations

```bash
cd backend
python -m pip install -r requirements.txt
alembic upgrade head
```

## Alternative: Use Windows Authentication

If you prefer not to use the `postgres` superuser, we can create a dedicated application user:

```sql
-- In psql as postgres user:
CREATE USER necrolink_app WITH PASSWORD 'strong_password_here';
GRANT CONNECT ON DATABASE necrolink TO necrolink_app;
GRANT USAGE ON SCHEMA public TO necrolink_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO necrolink_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO necrolink_app;
```

Then update `.env`:
```env
DB_USER=necrolink_app
DB_PASSWORD=strong_password_here
```

## Need Help?

Once you provide your PostgreSQL password or confirm you've completed the steps above, I'll:
1. Update the `.env` file
2. Run the migration verification
3. Test the backend connection
