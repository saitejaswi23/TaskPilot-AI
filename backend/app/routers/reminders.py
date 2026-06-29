from fastapi import APIRouter
from pydantic import BaseModel
from typing import List

router = APIRouter()

class ReminderPayload(BaseModel):
    tasks: List[dict]

@router.post("")
def reminders(payload: ReminderPayload):
    return {
        "motivational_reminders": ["You are on track—one small win can save the day."],
        "context_aware_reminders": ["Start with the task due soonest to reduce pressure."],
        "urgency_reminders": ["Deadline is approaching; focus on the highest-impact task now."]
    }
