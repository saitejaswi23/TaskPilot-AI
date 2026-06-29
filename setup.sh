#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
pip install -r backend/requirements.txt
cd frontend
npm install
cd ..
echo "Setup complete. Add your .env values and run docker-compose up --build"
