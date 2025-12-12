from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class CSVData(Base):
    __tablename__ = "csv_data"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    
    # File information
    original_filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    file_size = Column(Integer, nullable=False)
    
    # Parsed data structure
    columns = Column(JSON, nullable=True)  # Column names
    data_types = Column(JSON, nullable=True)  # Data types for each column
    total_rows = Column(Integer, nullable=True)
    sample_data = Column(JSON, nullable=True)  # First few rows for preview
    
    # Validation results
    validation_status = Column(String, default="pending")
    validation_errors = Column(JSON, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationship
    project = relationship("Project", back_populates="csv_data")
    
    def __repr__(self):
        return f"<CSVData {self.original_filename}>"
