# SentioCore

SentioCore is a sentiment and intent intelligence project with a hybrid architecture:

- Python/Cython model service (`FastAPI`) for inference
- Node.js backend gateway (`Express + MongoDB`) for app/API orchestration
- React frontend (`Vite`) for user interaction

This keeps ML logic in Python while using MERN patterns for product features and persistence.

## What This Project Solves

- Analyze user text for sentiment (`Positive`, `Negative`, `Neutral`)
- Extract business-useful entities (for example: `PRODUCT`, `AMOUNT`, `ACTION`)
- Support both single-text and batch analysis
- Store analysis history in MongoDB through the gateway backend

## Architecture

```text
Frontend (React :5173)
        ->
Backend Gateway (Express :5000)
        ->
Model Service (FastAPI :8001)
        ->
Backend (save to MongoDB, return response)
        ->
Frontend
```

## Tech Stack

- Python 3.10+
- Cython (compiled core modules)
- FastAPI + Uvicorn
- Node.js + Express
- MongoDB + Mongoose
- React + Vite
- Pytest
- Docker (for model-service containerization)

## Repository Structure

```text
SentioCore_Problem_Statement/
├── sentiocore/                 # Core analyzer package
├── service/                    # FastAPI model service
├── backend/                    # Express gateway + MongoDB integration
├── frontend/                   # React UI
├── models/                     # Model artifacts used by analyzer
├── tests/                      # Python tests
├── Dockerfile                  # Docker image for FastAPI service
└── pyproject.toml
```

## Core Features

- Single-text analysis via `/analyze`
- Batch analysis via `/batch` (up to 512 texts)
- Health checks
- Mongo-backed history (`/history`)
- Frontend panels for single and batch workflows

## Prerequisites

- Python `>=3.10`
- Node.js `>=18`
- MongoDB (local or Atlas)
- Git

## 1) Use as a Python Library

```bash
pip install sentiocore
```

```python
from sentiocore import Analyzer

analyzer = Analyzer()
result = analyzer.analyze("This product is amazing! I want to buy more.")
print(result)
```

## 2) Run Full Stack Locally

Run these in 3 terminals.

### Terminal A: FastAPI model service

```bash
cd "c:\Users\Hp\OneDrive\Desktop\internship\SentioCore_Problem_Statement"
python -m uvicorn service.main:app --host 127.0.0.1 --port 8001 --reload
```

### Terminal B: Node backend gateway

```bash
cd "c:\Users\Hp\OneDrive\Desktop\internship\SentioCore_Problem_Statement\backend"
npm install
cp .env.example .env
npm run dev
```

### Terminal C: React frontend

```bash
cd "c:\Users\Hp\OneDrive\Desktop\internship\SentioCore_Problem_Statement\frontend"
npm install
cp .env.example .env
npm run dev
```

### Access URLs

- Frontend: `http://localhost:5173`
- Backend gateway: `http://localhost:5000`
- FastAPI docs: `http://127.0.0.1:8001/docs`

## Environment Variables

### Backend (`backend/.env`)

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `5000` | Express server port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/sentiocore` | Mongo connection string |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed frontend origin |
| `FASTAPI_BASE_URL` | `http://127.0.0.1:8001` | Model-service base URL |
| `FASTAPI_TIMEOUT_MS` | `12000` | Gateway-to-model timeout |

### Frontend (`frontend/.env`)

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `http://127.0.0.1:5000` | Gateway base URL |

## API Reference

### Backend Gateway Endpoints (`:5000`)

- `GET /health`
- `POST /analyze`
- `POST /batch`
- `GET /history?limit=20`

#### `POST /analyze` request

```json
{
  "text": "Terrible quality, want a refund of $10"
}
```

#### `POST /analyze` response (example)

```json
{
  "sentiment": "Negative",
  "score": 0.86,
  "entities": [
    { "label": "AMOUNT", "text": "$10" },
    { "label": "ACTION", "text": "refund" }
  ],
  "tokens": ["terrible", "quality", "want", "a", "refund", "of", "$10"],
  "id": "6656f3..."
}
```

### FastAPI Model Endpoints (`:8001`)

- `GET /health`
- `POST /analyze`
- `POST /batch`

These endpoints are consumed by the Node gateway.

## Data Persistence (MongoDB)

`Analysis` documents store:

- `inputText`
- `sentiment`
- `score`
- `entities`
- `tokens`
- `mode` (`single` or `batch`)
- timestamps (`createdAt`, `updatedAt`)

## Testing

### Python tests

```bash
pytest -q
```

## Docker (FastAPI service)

The provided `Dockerfile` builds and runs the Python model service.

```bash
docker build -t sentiocore-model .
docker run -p 8000:8000 sentiocore-model
```

If you use Docker on `:8000`, update backend env:

```bash
FASTAPI_BASE_URL=http://127.0.0.1:8000
```

## Troubleshooting

- `npm` blocked in PowerShell: run `cmd /c npm install` and `cmd /c npm run dev`
- CORS error in browser: ensure backend `CORS_ORIGIN` matches frontend URL
- Gateway says model disconnected: verify FastAPI is running on `FASTAPI_BASE_URL`
- Empty history: check MongoDB is running and `MONGODB_URI` is valid

## Performance Targets

| Metric | Target |
|---|---|
| Classification F1 | >= 0.85 |
| Single-text latency | <= 8 ms |
| Batch throughput | >= 500 texts/sec |
| Docker image size | <= 300 MB |
| Test coverage | >= 90% |
| Cold start time | <= 2 s |

## License

MIT
