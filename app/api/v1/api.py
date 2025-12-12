from fastapi import APIRouter
from app.api.v1.endpoints import auth, projects, csv_data, charts, dashboard, analytics

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(projects.router, prefix="/projects", tags=["projects"])
api_router.include_router(csv_data.router, prefix="/csv", tags=["csv-data"])
api_router.include_router(charts.router, prefix="/charts", tags=["charts"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["analytics"])
