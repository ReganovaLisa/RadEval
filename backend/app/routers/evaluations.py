from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import os
import json
from .. import models, schemas, database

router = APIRouter(prefix="/api/evaluations", tags=["Evaluations"])

# Ensure results directory exists
RESULTS_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__)))), "results")
os.makedirs(RESULTS_DIR, exist_ok=True)
RESULTS_FILE = os.path.join(RESULTS_DIR, "evaluations.jsonl")

@router.post("", response_model=schemas.Evaluation)
def create_evaluation(eval_in: schemas.EvaluationCreate, db: Session = Depends(database.get_db)):
    task = db.query(models.Task).filter(models.Task.id == eval_in.task_id).first()
    if not task:
        raise HTTPException(status_code=400, detail="Invalid task_id")

    # Store in Database
    db_eval = models.Evaluation(
        task_id=eval_in.task_id,
        user_id=eval_in.user_id,
        feedback_data=eval_in.feedback_data
    )
    db.add(db_eval)
    db.commit()
    db.refresh(db_eval)

    # Store in Results folder
    result_entry = {
        "evaluation_id": db_eval.id,
        "task_id": eval_in.task_id,
        "user_id": eval_in.user_id,
        "feedback_data": eval_in.feedback_data,
        "created_at": db_eval.created_at.isoformat()
    }
    
    with open(RESULTS_FILE, "a") as f:
        f.write(json.dumps(result_entry) + "\n")

    return db_eval

@router.get("", response_model=List[schemas.Evaluation])
def get_evaluations(db: Session = Depends(database.get_db)):
    return db.query(models.Evaluation).all()
