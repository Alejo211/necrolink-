"""Authentication integration tests."""
import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_user_registration(async_client: AsyncClient):
    """Test user registration."""
    response = await async_client.post(
        "/api/v1/auth/register",
        json={
            "email": "test@example.com",
            "password": "testpassword123",
            "username": "testuser",
            "full_name": "Test User",
        },
    )
    
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "test@example.com"
    assert "id" in data
    assert data["verified"] == False


@pytest.mark.asyncio
async def test_user_login(async_client: AsyncClient):
    """Test user login."""
    # First create a user
    await async_client.post(
        "/api/v1/auth/register",
        json={
            "email": "login@example.com",
            "password": "testpassword123",
        },
    )
    
    # Then login
    response = await async_client.post(
        "/api/v1/auth/login",
        data={
            "username": "login@example.com",
            "password": "testpassword123",
        },
    )
    
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["token_type"] == "bearer"


@pytest.mark.asyncio
async def test_login_invalid_credentials(async_client: AsyncClient):
    """Test login with invalid credentials."""
    response = await async_client.post(
        "/api/v1/auth/login",
        data={
            "username": "nonexistent@example.com",
            "password": "wrongpassword",
        },
    )
    
    assert response.status_code == 401
    data = response.json()
    assert data["detail"] == "Incorrect email or password"


@pytest.mark.asyncio
async def test_refresh_token(async_client: AsyncClient):
    """Test token refresh."""
    # Create and login user
    await async_client.post(
        "/api/v1/auth/register",
        json={
            "email": "refresh@example.com",
            "password": "testpassword123",
        },
    )
    
    login_response = await async_client.post(
        "/api/v1/auth/login",
        data={
            "username": "refresh@example.com",
            "password": "testpassword123",
        },
    )
    
    refresh_token = login_response.json()["refresh_token"]
    
    # Refresh token
    response = await async_client.post(
        "/api/v1/auth/refresh-token",
        json={"refresh_token": refresh_token},
    )
    
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data


@pytest.mark.asyncio
async def test_protected_endpoint_requires_auth(async_client: AsyncClient):
    """Test that protected endpoints require authentication."""
    response = await async_client.get("/api/v1/users/me")
    
    assert response.status_code == 401
    data = response.json()
    assert data["detail"] == "Authentication required"
