"""Test fixtures and configuration."""
import pytest
import pytest_asyncio
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from app.database import Base, get_db
from app.main import app
from app.models.user import User
from app.auth.security import get_password_hash
from httpx import AsyncClient


# Test database URL
TEST_DATABASE_URL = "postgresql+asyncpg://postgres:postgres@localhost:5432/necrolink_test"


@pytest_asyncio.fixture(scope="function")
async def test_engine():
    """Create test database engine."""
    engine = create_async_engine(
        TEST_DATABASE_URL,
        echo=True,
        pool_size=5,
        max_overflow=10,
    )
    yield engine
    await engine.dispose()


@pytest_asyncio.fixture(scope="function")
async def test_db(test_engine):
    """Create test database tables."""
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


@pytest_asyncio.fixture(scope="function")
async def async_client(test_engine):
    """Create test client with test database session."""
    TestingSessionLocal = sessionmaker(
        bind=test_engine,
        class_=AsyncSession,
        expire_on_commit=False,
        autocommit=False,
        autoflush=False,
    )

    async def override_get_db():
        async with TestingSessionLocal() as session:
            try:
                yield session
            finally:
                await session.close()

    app.dependency_overrides[get_db] = override_get_db

    async with AsyncClient(app=app, base_url="http://test") as client:
        yield client

    app.dependency_overrides.clear()


@pytest_asyncio.fixture
async def test_user(async_client, test_db):
    """Create a test user."""
    from sqlalchemy.future import select
    from app.database import get_db
    
    # Override dependency for this fixture
    async def get_test_db():
        async with TestingSessionLocal() as session:
            try:
                yield session
            finally:
                await session.close()
    
    app.dependency_overrides[get_db] = get_test_db
    
    # Create user directly
    from sqlalchemy.ext.asyncio import AsyncSession
    engine = test_engine
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    async with engine.connect() as conn:
        async with conn.begin() as trans:
            result = await conn.execute(
                select(User).where(User.email == "test@example.com")
            )
            user = result.scalar_one_or_none()
            
            if not user:
                hashed_password = get_password_hash("testpassword123")
                user = User(
                    id="test-user-id",
                    email="test@example.com",
                    hashed_password=hashed_password,
                    username="testuser",
                    full_name="Test User",
                    role="user",
                    verified=True,
                )
                conn.sync_session.add(user)
                await trans.commit()
    
    app.dependency_overrides.clear()
    
    return user


@pytest.fixture
def auth_headers(test_user):
    """Create auth headers for test user."""
    from app.auth.security import create_access_token
    
    token = create_access_token(
        data={"sub": test_user.id, "role": test_user.role},
        expires_delta=None
    )
    
    return {"Authorization": f"Bearer {token}"}


class TestingSessionLocal:
    """Test database session factory."""
    def __init__(self, engine):
        self.engine = engine
        self.SessionLocal = sessionmaker(
            bind=engine,
            class_=AsyncSession,
            expire_on_commit=False,
        )
    
    async def __aenter__(self):
        self.session = self.SessionLocal()
        return self.session
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        await self.session.close()
