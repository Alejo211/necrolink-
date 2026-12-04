# Reports routes
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional

from app.database import get_db
from app.models.report import Report
from app.models.user import User
from app.models.incident import Incident
from app.schemas.report import ReportCreate, ReportUpdate, ReportResponse
from app.auth.dependencies import get_current_user
from app.ai.service import AIService

router = APIRouter()


@router.get("/", response_model=List[ReportResponse])
async def list_reports(
    incident_id: Optional[str] = Query(None, description="Filter by incident ID"),
    verified: Optional[bool] = Query(None, description="Filter by verification status"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List reports with optional filters."""
    from sqlalchemy.future import select
    
    query = select(Report)
    
    if incident_id:
        query = query.where(Report.incident_id == incident_id)
    
    if verified is not None:
        query = query.where(Report.verified == verified)
    
    result = await db.execute(query)
    reports = result.scalars().all()
    return reports


@router.post("/", response_model=ReportResponse, status_code=status.HTTP_201_CREATED)
async def create_report(
    report_data: ReportCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new report."""
    from sqlalchemy.future import select
    from app.ai.service import AIService
    
    # Check if incident exists using parameterized query
    result = await db.execute(
        select(Incident.id).where(Incident.id == report_data.incident_id)
    )
    incident = result.scalar_one_or_none()
    
    if not incident:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incident not found",
        )
    
    # Run AI classification
    ai_service = AIService()
    ai_result = await ai_service.classify_report(report_data.description)
    
    # Create report
    report = Report(
        incident_id=report_data.incident_id,
        reporter_id=report_data.reporter_id,
        title=report_data.title,
        description=report_data.description,
        images=report_data.images,
        videos=report_data.videos,
        audio=report_data.audio,
        location=report_data.location,
        coordinates=report_data.coordinates,
        status="pending",
        ai_sentiment=ai_result.get("sentiment", "neutral"),
        ai_confidence=ai_result.get("urgency_level") == "critical" and 80 or 50,
        extra_data=report_data.extra_data,
    )
    
    db.add(report)
    await db.commit()
    await db.refresh(report)
    
    return report


@router.get("/{report_id}", response_model=ReportResponse)
async def get_report(
    report_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get report by ID."""
    from sqlalchemy.future import select
    
    result = await db.execute(select(Report).where(Report.id == report_id))
    report = result.scalar_one_or_none()
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found",
        )
    
    return report


@router.put("/{report_id}", response_model=ReportResponse)
async def update_report(
    report_id: str,
    report_data: ReportUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update a report."""
    from sqlalchemy.future import select
    
    result = await db.execute(select(Report).where(Report.id == report_id))
    report = result.scalar_one_or_none()
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found",
        )
    
    # Update fields
    if report_data.title is not None:
        report.title = report_data.title
    if report_data.description is not None:
        report.description = report_data.description
    if report_data.status is not None:
        report.status = report_data.status
    if report_data.verified is not None:
        report.verified = report_data.verified
    if report_data.verified_by is not None:
        report.verified_by = report_data.verified_by
    if report_data.extra_data is not None:
        report.extra_data = report_data.extra_data
    
    await db.commit()
    await db.refresh(report)
    
    return report


@router.delete("/{report_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_report(
    report_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a report."""
    from sqlalchemy.future import select
    
    result = await db.execute(select(Report).where(Report.id == report_id))
    report = result.scalar_one_or_none()
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found",
        )
    
    if report.reporter_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only delete your own reports",
        )
    
    await db.delete(report)
    await db.commit()
    
    return None
