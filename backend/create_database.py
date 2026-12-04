#!/usr/bin/env python
"""Create necrolink database and enable PostGIS."""

import psycopg2
import os

# Get password from environment
password = os.environ.get("DB_PASSWORD", "12345")

print("Creating necrolink database and enabling PostGIS...")
print("=" * 60)

# Connect to postgres database
conn = psycopg2.connect(
    host="localhost",
    port=5432,
    database="postgres",
    user="postgres",
    password=password
)
conn.autocommit = True
cur = conn.cursor()

# Create database
try:
    cur.execute("CREATE DATABASE necrolink")
    print("[✓] Database 'necrolink' created successfully")
except psycopg2.errors.DuplicateDatabase:
    print("[i] Database 'necrolink' already exists")
except Exception as e:
    print(f"[✗] Failed to create database: {e}")
    conn.close()
    exit(1)

conn.close()

# Connect to necrolink database
conn = psycopg2.connect(
    host="localhost",
    port=5432,
    database="necrolink",
    user="postgres",
    password=password
)
cur = conn.cursor()

# Create PostGIS extension
try:
    cur.execute("CREATE EXTENSION IF NOT EXISTS postgis")
    print("[✓] PostGIS extension enabled")
except Exception as e:
    print(f"[✗] Failed to enable PostGIS: {e}")
    conn.close()
    exit(1)

# Verify PostGIS
cur.execute("SELECT PostGIS_full_version()")
version = cur.fetchone()[0]
print(f"[✓] PostGIS version: {version}")

cur.close()
conn.close()

print("\n" + "=" * 60)
print("[✓] Database setup completed successfully!")
