from fastapi import APIRouter
from pydantic import BaseModel
from typing import List

from app.services.gemini_service import prioritize_tasks, generate_schedule, generate_reminders, productivity_coach

router = APIRouter()

class PrioritizeRequest(BaseModel):
    tasks: List[dict]

class ScheduleRequest(BaseModel):
    tasks: List[dict]
    available_hours: int

@router.post("/prioritize")
def prioritize(payload: PrioritizeRequest):
    return prioritize_tasks(payload.tasks)

@router.post("/schedule")
def schedule(payload: ScheduleRequest):
    return generate_schedule(payload.tasks, payload.available_hours)

@router.post("/reminders")
def reminders(payload: PrioritizeRequest):
    return generate_reminders(payload.tasks)

@router.post("/coach")
def coach(payload: PrioritizeRequest):
    return productivity_coach(payload.tasks)
