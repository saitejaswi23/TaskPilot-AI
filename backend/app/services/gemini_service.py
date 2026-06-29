import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY", ""))
model = genai.GenerativeModel("gemini-2.5-flash")


def prioritize_tasks(tasks: list[dict]) -> dict:
    prompt = f"You are a productivity assistant. Rank the following tasks by urgency and importance. Return JSON with urgency_score, importance_score, suggested_order, explanation for each task. Tasks: {tasks}"
    response = model.generate_content(prompt)
    return {"result": response.text}


def generate_schedule(tasks: list[dict], available_hours: int) -> dict:
    prompt = f"Create a time-blocked daily schedule for these tasks within {available_hours} hours. Return JSON with daily_schedule, time_blocks, estimated_completion_times. Tasks: {tasks}"
    response = model.generate_content(prompt)
    return {"result": response.text}


def generate_reminders(tasks: list[dict]) -> dict:
    prompt = f"Generate motivational, context-aware, and urgency reminders for these tasks. Return JSON. Tasks: {tasks}"
    response = model.generate_content(prompt)
    return {"result": response.text}


def productivity_coach(tasks: list[dict]) -> dict:
    prompt = f"Give productivity tips, focus recommendations, and habit suggestions for these tasks. Return JSON. Tasks: {tasks}"
    response = model.generate_content(prompt)
    return {"result": response.text}
