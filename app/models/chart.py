from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class Chart(Base):
    __tablename__ = "charts"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    
    # Chart information
    title = Column(String, nullable=False)
    chart_type = Column(String, nullable=False)  # line, bar, pie, scatter, etc.
    
    # Chart configuration
    config = Column(JSON, nullable=False)  # Chart.js configuration
    data_query = Column(JSON, nullable=True)  # Which columns/data to use
    
    # Status
    is_active = Column(Boolean, default=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationship
    project = relationship("Project", back_populates="charts")
    
    def __repr__(self):
        return f"<Chart {self.title}>"
