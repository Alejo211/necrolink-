# Incident schemas
from pydantic import BaseModel, Field, field_validator
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


class IncidentPriority(str, Enum):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class IncidentStatus(str, Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    INVESTIGATING = "investigating"
    RESOLVED = "resolved"
    CLOSED = "closed"


class Location(BaseModel):
    type: str = Field(default="Point", pattern="^Point$")
    coordinates: List[float] = Field(..., min_length=2, max_length=2)


class IncidentCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: str = Field(..., min_length=1)
    incident_type: str = Field(..., min_length=1, max_length=100)
    priority: IncidentPriority = IncidentPriority.LOW
    status: IncidentStatus = IncidentStatus.PENDING
    location: Location
    address: Optional[str] = Field(default=None, max_length=500)
    created_by: str = Field(..., min_length=1)
    tags: Optional[List[str]] = Field(default=[])
    extra_data: Optional[Dict[str, Any]] = Field(default={})


class IncidentUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=255)
    description: Optional[str] = Field(default=None, min_length=1)
    incident_type: Optional[str] = Field(default=None, min_length=1, max_length=100)
    priority: Optional[IncidentPriority] = None
    status: Optional[IncidentStatus] = None
    address: Optional[str] = Field(default=None, max_length=500)
    confirmed_by: Optional[str] = None
    tags: Optional[List[str]] = None
    extra_data: Optional[Dict[str, Any]] = None


class IncidentResponse(BaseModel):
    id: str
    title: str
    description: str
    incident_type: str
    priority: IncidentPriority
    status: IncidentStatus
    location: Dict[str, Any]
    address: Optional[str]
    confirmed_by: Optional[str]
    confirmed_at: Optional[datetime]
    ai_priority: Optional[str]
    ai_category: Optional[str]
    ai_confidence: Optional[int]
    created_by: str
    created_at: datetime
    updated_at: datetime
    tags: List[str]
    extra_data: Dict[str, Any]
    
    class Config:
        from_attributes = True


class IncidentQuery(BaseModel):
    priority: Optional[IncidentPriority] = None
    status: Optional[IncidentStatus] = None
    incident_type: Optional[str] = None
    created_by: Optional[str] = None
    min_created_at: Optional[datetime] = None
    max_created_at: Optional[datetime] = None
    limit: int = Field(default=50, ge=1, le=100)
    offset: int = Field(default=0, ge=0)


class IncidentFilter(BaseModel):
    priorities: Optional[List[IncidentPriority]] = None
    statuses: Optional[List[IncidentStatus]] = None
    types: Optional[List[str]] = None
    location_radius: Optional[float] = None  # in kilometers
    center_coordinates: Optional[List[float]] = None
