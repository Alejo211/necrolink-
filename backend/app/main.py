# NECROLINK Main Application
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException
from fastapi.exceptions import RequestValidationError

from app.config import settings
from app.routes import incidents, users, reports, auth, sync


def create_application() -> FastAPI:
    """Create and configure the FastAPI application."""
    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description="NECROLINK Emergency Coordination Platform API",
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
    )
    
    # CORS middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
        expose_headers=["X-Request-ID"],
    )
    
    # Include routers
    app.include_router(auth.router, prefix=settings.API_V1_PREFIX, tags=["Authentication"])
    app.include_router(users.router, prefix=settings.API_V1_PREFIX, tags=["Users"])
    app.include_router(incidents.router, prefix=settings.API_V1_PREFIX, tags=["Incidents"])
    app.include_router(reports.router, prefix=settings.API_V1_PREFIX, tags=["Reports"])
    app.include_router(sync.router, prefix=settings.API_V1_PREFIX, tags=["Sync"])
    
    # Error handlers
    @app.exception_handler(StarletteHTTPException)
    async def http_exception_handler(request, exc):
        return JSONResponse(
            status_code=exc.status_code,
            content={"detail": exc.detail, "status_code": exc.status_code},
        )
    
    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(request, exc):
        return JSONResponse(
            status_code=422,
            content={"detail": "Validation error", "errors": exc.errors()},
        )
    
    @app.exception_handler(Exception)
    async def general_exception_handler(request, exc):
        if settings.DEBUG:
            return JSONResponse(
                status_code=500,
                content={"detail": str(exc), "status_code": 500},
            )
        return JSONResponse(
            status_code=500,
            content={"detail": "Internal server error", "status_code": 500},
        )
    
    @app.get("/health")
    async def health_check():
        return {"status": "healthy", "version": settings.APP_VERSION}
    
    return app


app = create_application()

if __name__ == "__main__":
    import uvicorn
    import os
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port, reload=settings.DEBUG)
