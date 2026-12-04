"""Sync queue integration tests."""
import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_add_to_sync_queue(async_client: AsyncClient, auth_headers: dict):
    """Test adding an item to the sync queue."""
    response = await async_client.post(
        "/api/v1/sync/queue",
        json={
            "record_type": "incident",
            "record_id": "test-incident-123",
            "operation": "create",
            "payload": {
                "title": "Sync Test Incident",
                "description": "Testing sync functionality",
                "incident_type": "flood",
                "priority": "medium",
                "status": "pending",
            },
        },
        headers=auth_headers,
    )
    
    assert response.status_code == 201
    data = response.json()
    assert data["record_type"] == "incident"
    assert data["operation"] == "create"
    assert data["status"] == "pending"


@pytest.mark.asyncio
async def test_get_sync_queue(async_client: AsyncClient, auth_headers: dict):
    """Test retrieving sync queue items."""
    response = await async_client.get(
        "/api/v1/sync/queue",
        headers=auth_headers,
    )
    
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)


@pytest.mark.asyncio
async def test_process_sync_queue(async_client: AsyncClient, auth_headers: dict):
    """Test processing the sync queue."""
    response = await async_client.post(
        "/api/v1/sync/process",
        headers=auth_headers,
    )
    
    assert response.status_code == 200
    data = response.json()
    assert "processed" in data
    assert "failed" in data
    assert "total" in data


@pytest.mark.asyncio
async def test_get_server_time(async_client: AsyncClient):
    """Test getting server time for synchronization."""
    response = await async_client.get(
        "/api/v1/sync/server-time",
    )
    
    assert response.status_code == 200
    data = response.json()
    assert "server_time" in data
    assert "timezone" in data
    assert data["timezone"] == "UTC"


@pytest.mark.asyncio
async def test_acknowledge_sync(async_client: AsyncClient, auth_headers: dict):
    """Test acknowledging sync completion."""
    response = await async_client.post(
        "/api/v1/sync/acknowledge",
        json={"last_sync_time": "2024-01-01T00:00:00+00:00"},
        headers=auth_headers,
    )
    
    assert response.status_code == 200
    data = response.json()
    assert "acknowledged" in data
    assert data["acknowledged"] == True
