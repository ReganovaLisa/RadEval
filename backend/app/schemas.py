from pydantic import BaseModel
from typing import List, Optional, Any, Dict
from datetime import datetime

class EvaluationCreate(BaseModel):
    user_id: str = "anonymous"
    task_id: str
    feedback_data: Dict[str, Any]

class Evaluation(BaseModel):
    id: int
    task_id: str
    user_id: str
    feedback_data: Dict[str, Any]
    created_at: datetime

    class Config:
        from_attributes = True

class TaskBase(BaseModel):
    id: str
    task_type: int
    context_data: Dict[str, Any]
    question_data: Dict[str, Any]
    
class Task(TaskBase):
    class Config:
        from_attributes = True
