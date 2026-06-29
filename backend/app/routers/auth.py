import os
from datetime import datetime, timedelta, timezone
from typing import Dict

import bcrypt
from fastapi import APIRouter, HTTPException
from jose import JWTError, jwt
from pydantic import BaseModel

router = APIRouter()

SECRET_KEY = os.getenv("JWT_SECRET_KEY", "last-minute-life-saver")
ALGORITHM = "HS256"

_USERS: Dict[str, str] = {}


class AuthRequest(BaseModel):
    email: str
    password: str


def create_token(email: str) -> str:
    payload = {"sub": email, "exp": datetime.now(timezone.utc) + timedelta(hours=8)}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(password.encode("utf-8"), hashed_password.encode("utf-8"))


def get_user_from_token(token: str) -> str:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload.get("sub") or ""
    except JWTError:
        return token


@router.post("/login")
def login(payload: AuthRequest):
    stored_hash = _USERS.get(payload.email)
    if not stored_hash or not verify_password(payload.password, stored_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return {"message": "Login successful", "token": create_token(payload.email), "user": {"email": payload.email}}


@router.post("/register")
def register(payload: AuthRequest):
    if payload.email in _USERS:
        raise HTTPException(status_code=409, detail="User already exists")
    _USERS[payload.email] = hash_password(payload.password)
    return {"message": "Registration successful", "token": create_token(payload.email), "user": {"email": payload.email}}


@router.post("/logout")
def logout():
    return {"message": "Logout successful"}
