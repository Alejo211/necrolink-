# User model
from sqlalchemy import Column, String, Integer, DateTime, Boolean, Enum, JSON, Text, text
from sqlalchemy.sql import func
from app.database import Base
from enum import Enum as PyEnum
from datetime import datetime
from typing import Optional, List
from sqlalchemy.orm import relationship


class UserRole(str, PyEnum):
    user = "user"
    operator = "operator"
    admin = "admin"
    emergency_service = "emergency_service"


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True, server_default=text("gen_random_uuid()"))
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    username = Column(String(100), unique=True, nullable=True)
    full_name = Column(String(255), nullable=True)
    role = Column(Enum(UserRole), nullable=False, default=UserRole.user)
    phone = Column(String(50), nullable=True)
    verified = Column(Boolean, nullable=False, default=False)
    
    # Location preference
    default_location = Column(String, nullable=True)
    
    # Profile
    avatar_url = Column(String(500), nullable=True)
    bio = Column(Text, nullable=True)
    
    # Stats
    total_incidents_reported = Column(Integer, nullable=False, default=0)
    total_incidents_confirmed = Column(Integer, nullable=False, default=0)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), default=func.now())
    updated_at = Column(DateTime(timezone=True), default=func.now(), onupdate=func.now())
    last_login = Column(DateTime(timezone=True), nullable=True)
    
    # Relations
    incidents = relationship("Incident", back_populates="creator", foreign_keys="Incident.created_by")
    confirmed_incidents = relationship("Incident", back_populates="confirmations", foreign_keys="Incident.confirmed_by")
    reports = relationship("Report", back_populates="reporter", foreign_keys="[Report.reporter_id]")
    
    # Settings as JSON
    settings = Column(JSON, nullable=True, default={})
    
    def __repr__(self) -> str:
        return f"<User {self.id}: {self.email}>"
