# Incidents routes
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from sqlalchemy import func

from app.database import get_db
from app.models.incident import Incident, IncidentPriority, IncidentStatus
from app.models.user import User
from app.schemas.incident import (
    IncidentCreate,
    IncidentUpdate,
    IncidentResponse,
    IncidentQuery,
    IncidentFilter
)
from app.auth.dependencies import get_current_user, get_current_operator
from app.ai.service import AIService

router = APIRouter()


@router.get("/", response_model=List[IncidentResponse])
async def list_incidents(
    filter: Optional[str] = Query(None, description="Priority filter: critical, high, medium, low"),
    status_filter: Optional[str] = Query(None, description="Status filter: pending, confirmed, investigating, resolved, closed"),
    type_filter: Optional[str] = Query(None, description="Incident type filter"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List incidents with optional filters."""
    from sqlalchemy.future import select
    from geoalchemy2 import functions
    
    query = select(Incident)
    
    if filter:
        query = query.where(Incident.priority == filter)
    
    if status_filter:
        query = query.where(Incident.status == status_filter)
    
    if type_filter:
        query = query.where(Incident.incident_type == type_filter)
    
    result = await db.execute(query)
    incidents = result.scalars().all()
    return incidents


@router.post("/", response_model=IncidentResponse, status_code=status.HTTP_201_CREATED)
async def create_incident(
    incident_data: IncidentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new incident."""
    from sqlalchemy.future import select
    from geoalchemy2 import functions
    from shapely.geometry import Point
    from geoalchemy2 import WKBElement
    
    # Check if user exists
    result = await db.execute(select(User).where(User.id == incident_data.created_by))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User not found",
        )
    
    # Create incident
    incident = Incident(
        title=incident_data.title,
        description=incident_data.description,
        incident_type=incident_data.incident_type,
        priority=incident_data.priority,
        status=incident_data.status,
        location=f"POINT({incident_data.location.coordinates[0]} {incident_data.location.coordinates[1]})",
        address=incident_data.address,
        created_by=incident_data.created_by,
        tags=incident_data.tags,
        extra_data=incident_data.extra_data,
    )
    
    db.add(incident)
    await db.flush()
    
    # Run AI analysis
    ai_service = AIService()
    ai_result = await ai_service.analyze_incident(incident.title, incident.description)
    
    incident.ai_priority = ai_result.priority
    incident.ai_category = ai_result.category
    incident.ai_confidence = ai_result.confidence
    
    await db.commit()
    await db.refresh(incident)
    
    return incident


@router.get("/{incident_id}", response_model=IncidentResponse)
async def get_incident(
    incident_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get incident by ID."""
    from sqlalchemy.future import select
    
    result = await db.execute(select(Incident).where(Incident.id == incident_id))
    incident = result.scalar_one_or_none()
    
    if not incident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incident not found",
        )
    
    return incident


@router.put("/{incident_id}", response_model=IncidentResponse)
async def update_incident(
    incident_id: str,
    incident_data: IncidentUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update an incident."""
    from sqlalchemy.future import select
    
    result = await db.execute(select(Incident).where(Incident.id == incident_id))
    incident = result.scalar_one_or_none()
    
    if not incident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incident not found",
        )
    
    # Update fields
    if incident_data.title is not None:
        incident.title = incident_data.title
    if incident_data.description is not None:
        incident.description = incident_data.description
    if incident_data.incident_type is not None:
        incident.incident_type = incident_data.incident_type
    if incident_data.priority is not None:
        incident.priority = incident_data.priority
    if incident_data.status is not None:
        incident.status = incident_data.status
    if incident_data.address is not None:
        incident.address = incident_data.address
    if incident_data.confirmed_by is not None:
        incident.confirmed_by = incident_data.confirmed_by
    if incident_data.tags is not None:
        incident.tags = incident_data.tags
    if incident_data.extra_data is not None:
        incident.extra_data = incident_data.extra_data
    
    await db.commit()
    await db.refresh(incident)
    
    return incident


@router.delete("/{incident_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_incident(
    incident_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete an incident (user's own incident only)."""
    from sqlalchemy.future import select
    
    result = await db.execute(select(Incident).where(Incident.id == incident_id))
    incident = result.scalar_one_or_none()
    
    if not incident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incident not found",
        )
    
    if incident.created_by != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only delete your own incidents",
        )
    
    await db.delete(incident)
    await db.commit()
    
    return None


@router.post("/{incident_id}/confirm", response_model=IncidentResponse)
async def confirm_incident(
    incident_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_operator)
):
    """Confirm an incident (operator only)."""
    from sqlalchemy.future import select
    from datetime import datetime
    
    result = await db.execute(select(Incident).where(Incident.id == incident_id))
    incident = result.scalar_one_or_none()
    
    if not incident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incident not found",
        )
    
    incident.status = IncidentStatus.CONFIRMED
    incident.confirmed_by = current_user.id
    incident.confirmed_at = datetime.utcnow()
    
    await db.commit()
    await db.refresh(incident)
    
    return incident


@router.get("/stats", response_model=dict)
async def get_incident_stats(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get incident statistics."""
    from sqlalchemy.future import select
    from sqlalchemy import func
    
    # Total incidents
    total_result = await db.execute(select(func.count(Incident.id)))
    total = total_result.scalar_one()
    
    # By priority
    priority_result = await db.execute(
        select(Incident.priority, func.count(Incident.id)).group_by(Incident.priority)
    )
    by_priority = {row[0]: row[1] for row in priority_result.all()}
    
    # By status
    status_result = await db.execute(
        select(Incident.status, func.count(Incident.id)).group_by(Incident.status)
    )
    by_status = {row[0]: row[1] for row in status_result.all()}
    
    return {
        "total": total,
        "by_priority": by_priority,
        "by_status": by_status,
    }
