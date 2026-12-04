# User schemas
from pydantic import BaseModel, Field, EmailStr, field_validator
from typing import Optional, Dict, Any
from datetime import datetime
from enum import Enum


class UserRole(str, Enum):
    user = "user"
    operator = "operator"
    admin = "admin"
    emergency_service = "emergency_service"


class UserBase(BaseModel):
    email: EmailStr
    username: Optional[str] = Field(default=None, min_length=3, max_length=100)
    full_name: Optional[str] = Field(default=None, max_length=255)
    phone: Optional[str] = Field(default=None, max_length=50)


class UserCreate(UserBase):
    password: str = Field(..., min_length=8, max_length=128)
    role: UserRole = UserRole.user
    settings: Optional[Dict[str, Any]] = Field(default={})
    
    @field_validator('role', mode='before')
    @classmethod
    def validate_role(cls, v):
        if isinstance(v, UserRole):
            return v.value
        return v


class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    username: Optional[str] = Field(default=None, min_length=3, max_length=100)
    full_name: Optional[str] = Field(default=None, max_length=255)
    phone: Optional[str] = Field(default=None, max_length=50)
    password: Optional[str] = Field(default=None, min_length=8, max_length=128)
    role: Optional[UserRole] = None
    settings: Optional[Dict[str, Any]] = None
    avatar_url: Optional[str] = Field(default=None, max_length=500)
    bio: Optional[str] = Field(default=None)


class UserResponse(BaseModel):
    id: str
    email: str
    username: Optional[str]
    full_name: Optional[str]
    role: UserRole
    phone: Optional[str]
    verified: bool
    avatar_url: Optional[str]
    bio: Optional[str]
    total_incidents_reported: int
    total_incidents_confirmed: int
    created_at: datetime
    updated_at: datetime
    last_login: Optional[datetime]
    settings: Dict[str, Any]
    
    class Config:
        from_attributes = True


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenPayload(BaseModel):
    sub: str
    role: str
    exp: datetime
