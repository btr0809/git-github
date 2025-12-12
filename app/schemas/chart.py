from pydantic import BaseModel
from datetime import datetime
from typing import Optional, Dict, Any

class ChartCreate(BaseModel):
    title: str
    chart_type: str  # line, bar, pie, scatter, etc.
    config: Dict[str, Any]
    data_query: Optional[Dict[str, Any]] = None

class ChartResponse(BaseModel):
    id: int
    project_id: int
    title: str
    chart_type: str
    config: Dict[str, Any]
    data_query: Optional[Dict[str, Any]]
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True
