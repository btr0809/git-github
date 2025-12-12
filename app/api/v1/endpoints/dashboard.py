from typing import List, Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.user import User
from app.models.project import Project
from app.models.chart import Chart
from app.models.csv_data import CSVData
from app.api.dependencies import get_current_active_user

router = APIRouter()

@router.get("/stats")
async def get_dashboard_stats(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """대시보드 통계 정보"""
    # 사용자의 프로젝트 통계
    total_projects = db.query(Project).filter(Project.owner_id == current_user.id).count()
    
    # 최근 프로젝트 (5개)
    recent_projects = db.query(Project).filter(
        Project.owner_id == current_user.id
    ).order_by(Project.created_at.desc()).limit(5).all()
    
    # 전체 차트 수
    user_projects = db.query(Project).filter(Project.owner_id == current_user.id).all()
    project_ids = [p.id for p in user_projects]
    total_charts = db.query(Chart).filter(Chart.project_id.in_(project_ids)).count()
    
    # 전체 CSV 파일 수
    total_csv_files = db.query(CSVData).filter(CSVData.project_id.in_(project_ids)).count()
    
    return {
        "total_projects": total_projects,
        "total_charts": total_charts,
        "total_csv_files": total_csv_files,
        "recent_projects": [
            {
                "id": p.id,
                "name": p.name,
                "description": p.description,
                "created_at": p.created_at.isoformat()
            }
            for p in recent_projects
        ]
    }

@router.get("/recent-projects")
async def get_recent_projects(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
) -> List[Dict[str, Any]]:
    """최근 프로젝트 조회"""
    recent_projects = db.query(Project).filter(
        Project.owner_id == current_user.id
    ).order_by(Project.created_at.desc()).limit(10).all()
    
    result = []
    for project in recent_projects:
        # 각 프로젝트의 차트와 CSV 데이터 수
        charts_count = db.query(Chart).filter(Chart.project_id == project.id).count()
        csv_count = db.query(CSVData).filter(CSVData.project_id == project.id).count()
        
        result.append({
            "id": project.id,
            "name": project.name,
            "description": project.description,
            "created_at": project.created_at.isoformat(),
            "updated_at": project.updated_at.isoformat() if project.updated_at else None,
            "charts_count": charts_count,
            "csv_count": csv_count
        })
    
    return result
