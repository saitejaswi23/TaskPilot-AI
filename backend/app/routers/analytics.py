from fastapi import APIRouter

router = APIRouter()

@router.get("")
def analytics_summary():
    return {
        "completed_tasks": 7,
        "pending_tasks": 4,
        "productivity_trend": [4, 6, 5, 8, 9],
        "category_distribution": {"Work": 3, "Personal": 2, "Study": 4}
    }
