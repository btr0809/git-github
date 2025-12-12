from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship, mapped_column
from sqlalchemy.sql import func
from app.core.database import Base

class Project(Base):
    __tablename__ = "projects"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(String, nullable=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Metadata for project (can store additional info)
    # SQLAlchemy에서 metadata는 예약어이므로 속성명을 project_metadata로 변경하고 컬럼명은 metadata로 지정
    project_metadata = Column('metadata', JSON, default={})
    
    # Relationships
    owner = relationship("User", back_populates="projects")
    csv_data = relationship("CSVData", back_populates="project", cascade="all, delete-orphan")
    charts = relationship("Chart", back_populates="project", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<Project {self.name}>"
