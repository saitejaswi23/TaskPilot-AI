from fastapi import APIRouter, Depends, HTTPException, Header
from pydantic import BaseModel
from typing import Optional

from app.firebase_config import create_task, get_tasks, update_task, delete_task
from app.routers.auth import get_user_from_token

router = APIRouter()

class TaskCreate(BaseModel):
    title: str
    description: str = ""
    category: str = "General"
    priority: str = "Medium"
    deadline: str = ""
    status: str = "pending"
    userId: Optional[str] = None

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    priority: Optional[str] = None
    deadline: Optional[str] = None
    status: Optional[str] = None

def get_current_user(authorization: Optional[str] = Header(default=None)) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid token")
    token = authorization.split(" ", 1)[1]
    if not token:
        raise HTTPException(status_code=401, detail="Missing or invalid token")
    user_id = get_user_from_token(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Missing or invalid token")
    return user_id

@router.get("")
def list_tasks(user_id: Optional[str] = None, current_user: str = Depends(get_current_user)):
    resolved_user_id = user_id or current_user
    return get_tasks(resolved_user_id)

@router.post("")
def create_task_endpoint(payload: TaskCreate, current_user: str = Depends(get_current_user)):
    task_data = payload.model_dump()
    task_data["userId"] = task_data.get("userId") or current_user
    return create_task(task_data)

@router.put("/{task_id}")
def update_task_endpoint(task_id: str, payload: TaskUpdate, current_user: str = Depends(get_current_user)):
    update_data = {k: v for k, v in payload.model_dump().items() if v is not None}
    return update_task(task_id, update_data)

@router.delete("/{task_id}")
def delete_task_endpoint(task_id: str):
    delete_task(task_id)
    return {"message": "Task deleted"}
