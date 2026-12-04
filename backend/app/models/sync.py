# Sync queue model for offline-first synchronization
from sqlalchemy import Column, String, DateTime, Enum, JSON, Integer, Boolean, text
from sqlalchemy.sql import func
from app.database import Base
from enum import Enum as PyEnum
from typing import Optional, Dict, Any
from datetime import datetime


class SyncStatus(str, PyEnum):
    PENDING = "pending"
    SYNCING = "syncing"
    COMPLETED = "completed"
    FAILED = "failed"
    SKIPPED = "skipped"


class SyncOperation(str, PyEnum):
    CREATE = "create"
    UPDATE = "update"
    DELETE = "delete"
    SYNCHRONIZE = "synchronize"


class SyncQueueItem(Base):
    __tablename__ = "sync_queue"

    id = Column(String, primary_key=True, index=True, server_default=text("gen_random_uuid()"))
    
    # Record reference
    record_type = Column(String(50), nullable=False, index=True)  # incident, report, user
    record_id = Column(String, nullable=False, index=True)
    
    # Operation
    operation = Column(Enum(SyncOperation), nullable=False, default=SyncOperation.CREATE)
    
    # Payload - stores the data to sync
    payload = Column(JSON, nullable=False, default={})
    
    # Status tracking
    status = Column(Enum(SyncStatus), nullable=False, default=SyncStatus.PENDING, index=True)
    error_message = Column(String, nullable=True)
    retry_count = Column(Integer, nullable=False, default=0)
    max_retries = Column(Integer, nullable=False, default=3)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), default=func.now())
    updated_at = Column(DateTime(timezone=True), default=func.now(), onupdate=func.now())
    completed_at = Column(DateTime(timezone=True), nullable=True)
    
    # Server sync tracking
    server_version = Column(Integer, nullable=True)
    local_version = Column(Integer, nullable=False, default=1)
    
    def __repr__(self) -> str:
        return f"<SyncQueueItem {self.id}: {self.record_type}/{self.record_id} - {self.operation}>"
