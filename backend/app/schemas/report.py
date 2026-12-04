# Report schemas
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime


class ReportCreate(BaseModel):
    incident_id: str = Field(..., min_length=1)
    reporter_id: str = Field(..., min_length=1)
    title: Optional[str] = Field(default=None, max_length=255)
    description: str = Field(..., min_length=1)
    images: Optional[List[str]] = Field(default=[])
    videos: Optional[List[str]] = Field(default=[])
    audio: Optional[List[str]] = Field(default=[])
    location: Optional[str] = Field(default=None, max_length=500)
    coordinates: Optional[str] = Field(default=None, max_length=100)
    extra_data: Optional[Dict[str, Any]] = Field(default={})


class ReportUpdate(BaseModel):
    title: Optional[str] = Field(default=None, max_length=255)
    description: Optional[str] = Field(default=None, min_length=1)
    status: Optional[str] = Field(default=None, max_length=50)
    verified: Optional[bool] = None
    verified_by: Optional[str] = None
    extra_data: Optional[Dict[str, Any]] = None


class ReportResponse(BaseModel):
    id: str
    incident_id: str
    reporter_id: str
    title: Optional[str]
    description: str
    images: List[str]
    videos: List[str]
    audio: List[str]
    location: Optional[str]
    coordinates: Optional[str]
    status: str
    verified: bool
    verified_by: Optional[str]
    verified_at: Optional[datetime]
    ai_confidence: Optional[int]
    ai_sentiment: Optional[str]
    created_at: datetime
    updated_at: datetime
    extra_data: Dict[str, Any]
    
    class Config:
        from_attributes = True
