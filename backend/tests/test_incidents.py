"""Incident management integration tests."""
import pytest
from httpx import AsyncClient
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.incident import Incident, IncidentPriority, IncidentStatus
from app.models.user import User


@pytest.mark.asyncio
async def test_create_incident(async_client: AsyncClient, auth_headers: dict):
    """Test creating a new incident."""
    response = await async_client.post(
        "/api/v1/incidents",
        json={
            "title": "Emergency Test Incident",
            "description": "This is a test emergency incident for integration testing.",
            "incident_type": "medical",
            "priority": "critical",
            "status": "pending",
            "location": {
                "type": "Point",
                "coordinates": [-78.5249, -0.2299]
            },
            "address": "Test Location, Quito, Ecuador",
            "created_by": "test-user-id",
        },
        headers=auth_headers,
    )
    
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Emergency Test Incident"
    assert data["priority"] == "critical"
    assert data["status"] == "pending"
    assert "id" in data
    assert data["ai_priority"] is not None  # AI analysis was run


@pytest.mark.asyncio
async def test_list_incidents(async_client: AsyncClient, auth_headers: dict):
    """Test listing incidents with filters."""
    response = await async_client.get(
        "/api/v1/incidents",
        headers=auth_headers,
        params={
            "filter": "critical",
        },
    )
    
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)


@pytest.mark.asyncio
async def test_get_incident_by_id(async_client: AsyncClient, auth_headers: dict):
    """Test getting a specific incident."""
    # Create incident first
    create_response = await async_client.post(
        "/api/v1/incidents",
        json={
            "title": "Get By ID Test",
            "description": "Test incident",
            "incident_type": "flood",
            "priority": "medium",
            "status": "pending",
            "location": {"type": "Point", "coordinates": [-78.5249, -0.2299]},
            "created_by": "test-user-id",
        },
        headers=auth_headers,
    )
    
    incident_id = create_response.json()["id"]
    
    # Get incident by ID
    response = await async_client.get(
        f"/api/v1/incidents/{incident_id}",
        headers=auth_headers,
    )
    
    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "Get By ID Test"


@pytest.mark.asyncio
async def test_update_incident(async_client: AsyncClient, auth_headers: dict):
    """Test updating an incident."""
    # Create incident
    create_response = await async_client.post(
        "/api/v1/incidents",
        json={
            "title": "Update Test",
            "description": "Original description",
            "incident_type": "fire",
            "priority": "low",
            "status": "pending",
            "location": {"type": "Point", "coordinates": [-78.5249, -0.2299]},
            "created_by": "test-user-id",
        },
        headers=auth_headers,
    )
    
    incident_id = create_response.json()["id"]
    
    # Update incident
    response = await async_client.put(
        f"/api/v1/incidents/{incident_id}",
        json={
            "title": "Updated Title",
            "priority": "high",
            "status": "confirmed",
        },
        headers=auth_headers,
    )
    
    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "Updated Title"
    assert data["priority"] == "high"


@pytest.mark.asyncio
async def test_confirm_incident(async_client: AsyncClient, auth_headers: dict):
    """Test confirming an incident."""
    # Create incident
    create_response = await async_client.post(
        "/api/v1/incidents",
        json={
            "title": "Confirm Test",
            "description": "Test incident to confirm",
            "incident_type": "traffic",
            "priority": "medium",
            "status": "pending",
            "location": {"type": "Point", "coordinates": [-78.5249, -0.2299]},
            "created_by": "test-user-id",
        },
        headers=auth_headers,
    )
    
    incident_id = create_response.json()["id"]
    
    # Confirm incident
    response = await async_client.post(
        f"/api/v1/incidents/{incident_id}/confirm",
        headers=auth_headers,
    )
    
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "confirmed"
    assert data["confirmed_by"] is not None


@pytest.mark.asyncio
async def test_delete_incident(async_client: AsyncClient, auth_headers: dict):
    """Test deleting an incident."""
    # Create incident
    create_response = await async_client.post(
        "/api/v1/incidents",
        json={
            "title": "Delete Test",
            "description": "This will be deleted",
            "incident_type": "other",
            "priority": "low",
            "status": "pending",
            "location": {"type": "Point", "coordinates": [-78.5249, -0.2299]},
            "created_by": "test-user-id",
        },
        headers=auth_headers,
    )
    
    incident_id = create_response.json()["id"]
    
    # Delete incident
    response = await async_client.delete(
        f"/api/v1/incidents/{incident_id}",
        headers=auth_headers,
    )
    
    assert response.status_code == 204
    
    # Verify deletion
    get_response = await async_client.get(
        f"/api/v1/incidents/{incident_id}",
        headers=auth_headers,
    )
    assert get_response.status_code == 404


@pytest.mark.asyncio
async def test_get_incident_stats(async_client: AsyncClient, auth_headers: dict):
    """Test getting incident statistics."""
    response = await async_client.get(
        "/api/v1/incidents/stats",
        headers=auth_headers,
    )
    
    assert response.status_code == 200
    data = response.json()
    assert "total" in data
    assert "by_priority" in data
    assert "by_status" in data
    assert isinstance(data["total"], int)
