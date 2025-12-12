from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, Dict, Any

class ProjectCreate(BaseModel):
    name: str
    description: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None

class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None

class ProjectResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    owner_id: int
    metadata: Optional[Dict[str, Any]] = Field(alias='project_metadata')  # 모델의 project_metadata를 metadata로 매핑
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True
        populate_by_name = True  # alias와 원래 이름 모두 허용
