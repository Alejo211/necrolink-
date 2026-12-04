# Incident model with PostGIS support
from sqlalchemy import Column, String, Integer, DateTime, Text, Enum, Boolean, JSON, ForeignKey, text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.sql import func
from geoalchemy2 import Geometry
from app.database import Base
from enum import Enum as PyEnum
from typing import Optional, List, Dict, Any
from sqlalchemy.orm import relationship
from datetime import datetime


class IncidentPriority(str, PyEnum):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class IncidentStatus(str, PyEnum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    INVESTIGATING = "investigating"
    RESOLVED = "resolved"
    CLOSED = "closed"


class Incident(Base):
    __tablename__ = "incidents"

    id = Column(String, primary_key=True, index=True, server_default=text("gen_random_uuid()"))
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    incident_type = Column(String(100), nullable=False, index=True)
    priority = Column(Enum(IncidentPriority), nullable=False, default=IncidentPriority.LOW, index=True)
    status = Column(Enum(IncidentStatus), nullable=False, default=IncidentStatus.PENDING, index=True)
    location = Column(Geometry(geometry_type="POINT", srid=4326), nullable=False)
    address = Column(String(500), nullable=True)
    
    # Confirmation
    confirmed_by = Column(String, ForeignKey("users.id"), nullable=True)
    confirmed_at = Column(DateTime(timezone=True), nullable=True)
    
    # AI analysis
    ai_priority = Column(String(50), nullable=True)
    ai_category = Column(String(100), nullable=True)
    ai_confidence = Column(Integer, nullable=True)
    
    # User
    created_by = Column(String, ForeignKey("users.id"), nullable=False)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), default=func.now())
    updated_at = Column(DateTime(timezone=True), default=func.now(), onupdate=func.now())
    
    # Relations
    creator = relationship("User", back_populates="incidents", foreign_keys=[created_by])
    confirmations = relationship("User", back_populates="confirmed_incidents", foreign_keys=[confirmed_by])
    reports = relationship("Report", back_populates="incident", cascade="all, delete-orphan")
    
    # Additional data as JSON
    tags = Column(JSONB, nullable=True, default=[])
    extra_data = Column(JSONB, nullable=True, default={})
    
    def __repr__(self) -> str:
        return f"<Incident {self.id}: {self.title}>"
