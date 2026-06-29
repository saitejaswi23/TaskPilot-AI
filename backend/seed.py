import json
from pathlib import Path
from app.firebase_config import create_task

sample_path = Path(__file__).resolve().parent.parent / 'docs' / 'sample-data.json'
with sample_path.open() as handle:
    tasks = json.load(handle)

for task in tasks:
    create_task(task)

print('Seeded sample tasks')
