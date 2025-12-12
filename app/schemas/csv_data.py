from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List, Dict, Any

class CSVDataCreate(BaseModel):
    original_filename: str
    columns: List[str]
    data_types: Dict[str, str]
    total_rows: int
    sample_data: List[Dict[str, Any]]

class CSVDataResponse(BaseModel):
    id: int
    project_id: int
    original_filename: str
    file_path: str
    file_size: int
    columns: Optional[List[str]]
    data_types: Optional[Dict[str, str]]
    total_rows: Optional[int]
    sample_data: Optional[List[Dict[str, Any]]]
    validation_status: str
    validation_errors: Optional[Dict[str, Any]]
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True
