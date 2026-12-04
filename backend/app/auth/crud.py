# CRUD operations for users
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.models.user import User
from app.auth.security import get_password_hash
from typing import Optional
import uuid


async def get_user_by_email(db: AsyncSession, email: str) -> Optional[User]:
    """Get user by email."""
    result = await db.execute(select(User).where(User.email == email))
    return result.scalar_one_or_none()


async def get_user_by_id(db: AsyncSession, user_id: str) -> Optional[User]:
    """Get user by ID."""
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalar_one_or_none()


async def create_user(
    db: AsyncSession,
    email: str,
    password: str,
    username: Optional[str] = None,
    full_name: Optional[str] = None,
    role: str = "user",
    phone: Optional[str] = None,
    settings: dict = None
) -> User:
    """Create a new user."""
    hashed_password = get_password_hash(password)
    user_id = str(uuid.uuid4())
    
    user = User(
        id=user_id,
        email=email,
        hashed_password=hashed_password,
        username=username,
        full_name=full_name,
        role=role,
        phone=phone,
        settings=settings or {},
    )
    
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user


async def update_user(
    db: AsyncSession,
    user: User,
    email: Optional[str] = None,
    username: Optional[str] = None,
    full_name: Optional[str] = None,
    password: Optional[str] = None,
    phone: Optional[str] = None,
    role: Optional[str] = None,
    settings: Optional[dict] = None,
    avatar_url: Optional[str] = None,
    bio: Optional[str] = None
) -> User:
    """Update user information."""
    if email is not None:
        user.email = email
    if username is not None:
        user.username = username
    if full_name is not None:
        user.full_name = full_name
    if password is not None:
        user.hashed_password = get_password_hash(password)
    if phone is not None:
        user.phone = phone
    if role is not None:
        user.role = role
    if settings is not None:
        user.settings = settings
    if avatar_url is not None:
        user.avatar_url = avatar_url
    if bio is not None:
        user.bio = bio
    
    await db.commit()
    await db.refresh(user)
    return user


async def delete_user(db: AsyncSession, user: User) -> bool:
    """Delete a user."""
    await db.delete(user)
    await db.commit()
    return True
