from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import models, database

router = APIRouter(prefix="/api/auth", tags=["Auth"])

@router.post("/login")
def login(body: dict, db: Session = Depends(database.get_db)):
    username = body.get("username", "").strip()
    if not username:
        raise HTTPException(status_code=400, detail="Username required")
    user = db.query(models.User).filter(models.User.username == username).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not allowed")
    return {"username": user.username, "is_admin": user.is_admin}

@router.get("/users")
def list_users(db: Session = Depends(database.get_db)):
    """Returns all users (for admin user-selector)."""
    users = db.query(models.User).all()
    return [{"username": u.username, "is_admin": u.is_admin} for u in users]

@router.post("/users")
def create_user(body: dict, db: Session = Depends(database.get_db)):
    """Admin endpoint to add a new annotator."""
    username = body.get("username", "").strip().lower()
    if not username:
        raise HTTPException(status_code=400, detail="Username is required")
    if len(username) < 2:
        raise HTTPException(status_code=400, detail="Username must be at least 2 characters")
    existing = db.query(models.User).filter(models.User.username == username).first()
    if existing:
        raise HTTPException(status_code=409, detail=f"User '{username}' already exists")
    new_user = models.User(username=username, is_admin=False)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"username": new_user.username, "is_admin": new_user.is_admin}
