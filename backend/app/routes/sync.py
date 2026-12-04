# Sync routes for offline-first synchronization
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Dict, Any, Optional
from datetime import datetime

from app.database import get_db
from app.models.sync import SyncQueueItem, SyncStatus, SyncOperation
from app.models.user import User
from app.schemas.incident import IncidentCreate, IncidentResponse
from app.auth.dependencies import get_current_user

router = APIRouter()


@router.get("/queue", response_model=List[Dict[str, Any]])
async def get_sync_queue(
    status_filter: Optional[str] = Query(None, description="Filter by status"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get sync queue items for current user."""
    from sqlalchemy.future import select
    
    query = select(SyncQueueItem).where(
        SyncQueueItem.payload["created_by"].astext == current_user.id
    )
    
    if status_filter:
        query = query.where(SyncQueueItem.status == status_filter)
    
    query = query.order_by(SyncQueueItem.created_at.desc())
    
    result = await db.execute(query)
    queue_items = result.scalars().all()
    
    return [item.to_dict() if hasattr(item, "to_dict") else {
        "id": item.id,
        "record_type": item.record_type,
        "record_id": item.record_id,
        "operation": item.operation,
        "payload": item.payload,
        "status": item.status,
        "error_message": item.error_message,
        "retry_count": item.retry_count,
        "created_at": item.created_at.isoformat() if item.created_at else None,
    } for item in queue_items]


@router.post("/queue", response_model=Dict[str, Any])
async def add_to_sync_queue(
    record_type: str,
    record_id: str,
    operation: str,
    payload: Dict[str, Any],
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Add an item to the sync queue."""
    from sqlalchemy.future import select
    
    # Check if record exists in the queue
    existing = await db.execute(
        select(SyncQueueItem).where(
            SyncQueueItem.record_type == record_type,
            SyncQueueItem.record_id == record_id,
            SyncQueueItem.status.in_([SyncStatus.PENDING, SyncStatus.SYNCING])
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Item already in sync queue",
        )
    
    # Create queue item
    queue_item = SyncQueueItem(
        record_type=record_type,
        record_id=record_id,
        operation=SyncOperation(operation),
        payload=payload,
        status=SyncStatus.PENDING,
        local_version=1,
    )
    
    db.add(queue_item)
    await db.commit()
    await db.refresh(queue_item)
    
    return {
        "id": queue_item.id,
        "record_type": queue_item.record_type,
        "record_id": queue_item.record_id,
        "operation": queue_item.operation,
        "payload": queue_item.payload,
        "status": queue_item.status,
        "created_at": queue_item.created_at.isoformat() if queue_item.created_at else None,
    }


@router.post("/process")
async def process_sync_queue(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Process items in the sync queue."""
    from sqlalchemy.future import select
    from app.models.incident import Incident
    from app.models.report import Report
    from sqlalchemy import func
    
    # Get pending items
    result = await db.execute(
        select(SyncQueueItem).where(
            SyncQueueItem.status == SyncStatus.PENDING
        ).limit(50)
    )
    queue_items = result.scalars().all()
    
    processed = []
    failed = []
    
    for item in queue_items:
        try:
            item.status = SyncStatus.SYNCING
            await db.commit()
            
            # Process based on operation
            if item.operation == SyncOperation.CREATE:
                if item.record_type == "incident":
                    # Create incident in database
                    incident = Incident(
                        id=item.record_id,
                        **item.payload,
                        created_by=current_user.id,
                    )
                    db.add(incident)
                    await db.commit()
                    
                    # Sync reports if any
                    if "reports" in item.payload:
                        for report_data in item.payload["reports"]:
                            report = Report(
                                id=report_data["id"],
                                incident_id=item.record_id,
                                **report_data,
                                reporter_id=current_user.id,
                            )
                            db.add(report)
                        await db.commit()
                
            elif item.operation == SyncOperation.UPDATE:
                if item.record_type == "incident":
                    # Update incident
                    incident = await db.get(Incident, item.record_id)
                    if incident:
                        for key, value in item.payload.items():
                            setattr(incident, key, value)
                        await db.commit()
            
            elif item.operation == SyncOperation.DELETE:
                if item.record_type == "incident":
                    # Delete incident
                    incident = await db.get(Incident, item.record_id)
                    if incident:
                        await db.delete(incident)
                        await db.commit()
            
            item.status = SyncStatus.COMPLETED
            item.completed_at = func.now()
            item.server_version = item.local_version + 1
            processed.append(item.record_id)
            
        except Exception as e:
            item.status = SyncStatus.FAILED
            item.error_message = str(e)
            item.retry_count += 1
            failed.append({"record_id": item.record_id, "error": str(e)})
        
        await db.commit()
    
    return {
        "processed": processed,
        "failed": failed,
        "total": len(queue_items),
    }


@router.get("/server-time")
async def get_server_time():
    """Get current server time for synchronization."""
    return {
        "server_time": datetime.utcnow().isoformat(),
        "timezone": "UTC",
    }


@router.post("/acknowledge")
async def acknowledge_sync(
    last_sync_time: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Acknowledge sync completion and get updates since last sync."""
    from datetime import datetime
    from sqlalchemy.future import select
    
    last_sync = datetime.fromisoformat(last_sync_time.replace("Z", "+00:00"))
    
    # Get incidents updated since last sync
    from app.models.incident import Incident
    
    result = await db.execute(
        select(Incident).where(
            Incident.updated_at > last_sync
        ).limit(100)
    )
    updated_incidents = result.scalars().all()
    
    return {
        "acknowledged": True,
        "last_sync_time": last_sync_time,
        "updated_incidents_count": len(updated_incidents),
        "updated_incidents": [
            {
                "id": i.id,
                "title": i.title,
                "priority": i.priority,
                "status": i.status,
                "updated_at": i.updated_at.isoformat(),
            }
            for i in updated_incidents
        ],
    }
