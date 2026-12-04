# Report model
from sqlalchemy import Column, String, DateTime, Text, ForeignKey, Integer, Boolean, text
from sqlalchemy.sql import func
from app.database import Base
from typing import Optional, Dict, Any
from sqlalchemy.orm import relationship
from datetime import datetime
from sqlalchemy.dialects.postgresql import JSONB


class Report(Base):
    __tablename__ = "reports"

    id = Column(String, primary_key=True, index=True, server_default=text("gen_random_uuid()"))
    incident_id = Column(String, ForeignKey("incidents.id", ondelete="CASCADE"), nullable=False)
    reporter_id = Column(String, ForeignKey("users.id"), nullable=False)
    
    # Report content
    title = Column(String(255), nullable=True)
    description = Column(Text, nullable=False)
    
    # Media references
    images = Column(JSONB, nullable=True, default=[])  # Array of image URLs
    videos = Column(JSONB, nullable=True, default=[])  # Array of video URLs
    audio = Column(JSONB, nullable=True, default=[])   # Array of audio URLs
    
    # Location
    location = Column(String, nullable=True)  # Free text location
    coordinates = Column(String, nullable=True)  # "lat,lon" string
    
    # Status
    status = Column(String(50), nullable=False, default="pending")
    
    # Verification
    verified = Column(Boolean, nullable=False, default=False)
    verified_by = Column(String, ForeignKey("users.id"), nullable=True)
    verified_at = Column(DateTime(timezone=True), nullable=True)
    
    # AI analysis
    ai_confidence = Column(Integer, nullable=True)
    ai_sentiment = Column(String(50), nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), default=func.now())
    updated_at = Column(DateTime(timezone=True), default=func.now(), onupdate=func.now())
    
    # Relations
    incident = relationship("Incident", back_populates="reports")
    reporter = relationship("User", back_populates="reports", foreign_keys="[Report.reporter_id]")
    
    # Additional data
    extra_data = Column(JSONB, nullable=True, default={})
    
    def __repr__(self) -> str:
        return f"<Report {self.id}: {self.title or 'No title'}>"
