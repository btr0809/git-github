from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.user import User
from app.models.project import Project
from app.models.chart import Chart
from app.schemas.chart import ChartCreate, ChartResponse
from app.api.dependencies import get_current_active_user

router = APIRouter()

@router.post("/{project_id}", response_model=ChartResponse, status_code=status.HTTP_201_CREATED)
async def create_chart(
    project_id: int,
    chart_data: ChartCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """새 차트 생성"""
    # 프로젝트 확인
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.owner_id == current_user.id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    new_chart = Chart(
        project_id=project_id,
        title=chart_data.title,
        chart_type=chart_data.chart_type,
        config=chart_data.config,
        data_query=chart_data.data_query
    )
    
    db.add(new_chart)
    db.commit()
    db.refresh(new_chart)
    
    return new_chart

@router.get("/project/{project_id}", response_model=List[ChartResponse])
async def get_charts(
    project_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """프로젝트의 모든 차트 조회"""
    # 프로젝트 확인
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.owner_id == current_user.id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    charts = db.query(Chart).filter(Chart.project_id == project_id).all()
    return charts

@router.get("/{chart_id}", response_model=ChartResponse)
async def get_chart(
    chart_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """특정 차트 조회"""
    chart = db.query(Chart).filter(Chart.id == chart_id).first()
    
    if not chart:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chart not found"
        )
    
    # 권한 확인
    project = db.query(Project).filter(Project.id == chart.project_id).first()
    if project.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized"
        )
    
    return chart

@router.put("/{chart_id}", response_model=ChartResponse)
async def update_chart(
    chart_id: int,
    chart_data: ChartCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """차트 수정"""
    chart = db.query(Chart).filter(Chart.id == chart_id).first()
    
    if not chart:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chart not found"
        )
    
    # 권한 확인
    project = db.query(Project).filter(Project.id == chart.project_id).first()
    if project.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized"
        )
    
    # 차트 정보 업데이트
    chart.title = chart_data.title
    chart.chart_type = chart_data.chart_type
    chart.config = chart_data.config
    chart.data_query = chart_data.data_query
    
    db.commit()
    db.refresh(chart)
    
    return chart

@router.delete("/{chart_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_chart(
    chart_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """차트 삭제"""
    chart = db.query(Chart).filter(Chart.id == chart_id).first()
    
    if not chart:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chart not found"
        )
    
    # 권한 확인
    project = db.query(Project).filter(Project.id == chart.project_id).first()
    if project.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized"
        )
    
    db.delete(chart)
    db.commit()
    
    return None
