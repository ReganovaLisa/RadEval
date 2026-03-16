from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, JSON, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class Task(Base):
    __tablename__ = "tasks"
    id = Column(String, primary_key=True, index=True) # e.g. "Task_1"
    task_type = Column(Integer) # 1, 2, 3, or 4
    context_data = Column(JSON) # demographics, images, history
    question_data = Column(JSON) # descriptions to evaluate/choose
    created_at = Column(DateTime, default=datetime.utcnow)
    
    evaluations = relationship("Evaluation", back_populates="task")

class Evaluation(Base):
    __tablename__ = "evaluations"
    id = Column(Integer, primary_key=True, index=True)
    task_id = Column(String, ForeignKey("tasks.id"))
    user_id = Column(String, default="anonymous")
    feedback_data = Column(JSON) # User's points, choice, text
    created_at = Column(DateTime, default=datetime.utcnow)
    
    task = relationship("Task", back_populates="evaluations")
