import os
import uuid
from typing import Any, Dict, List

import firebase_admin
from firebase_admin import credentials, firestore

_MEMORY_STORE: Dict[str, Dict[str, Any]] = {}

try:
    if not firebase_admin._apps:
        cred_path = os.getenv("FIREBASE_CREDENTIALS_PATH")
        if cred_path:
            cred = credentials.Certificate(cred_path)
        else:
            cred = credentials.ApplicationDefault()
        firebase_admin.initialize_app(cred)
    db = firestore.client()
except Exception:
    db = None


def create_task(task_data: Dict[str, Any]) -> Dict[str, Any]:
    if db is not None:
        try:
            doc_ref = db.collection("tasks").document()
            task_data["id"] = doc_ref.id
            doc_ref.set(task_data)
            return task_data
        except Exception:
            pass

    task_id = task_data.get("id") or str(uuid.uuid4())
    task_data["id"] = task_id
    _MEMORY_STORE[task_id] = task_data
    return task_data


def get_tasks(user_id: str) -> List[Dict[str, Any]]:
    if db is not None:
        try:
            docs = db.collection("tasks").where("userId", "==", user_id).stream()
            return [doc.to_dict() for doc in docs]
        except Exception:
            pass

    return [task for task in _MEMORY_STORE.values() if task.get("userId") == user_id]


def update_task(task_id: str, task_data: Dict[str, Any]) -> Dict[str, Any]:
    if db is not None:
        try:
            doc_ref = db.collection("tasks").document(task_id)
            doc_ref.update(task_data)
            return doc_ref.get().to_dict()
        except Exception:
            pass

    existing = _MEMORY_STORE.get(task_id)
    if existing is None:
        existing = {"id": task_id}
    existing.update(task_data)
    _MEMORY_STORE[task_id] = existing
    return existing


def delete_task(task_id: str) -> None:
    if db is not None:
        try:
            db.collection("tasks").document(task_id).delete()
            return
        except Exception:
            pass

    _MEMORY_STORE.pop(task_id, None)
