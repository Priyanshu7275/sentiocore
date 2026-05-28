<h1 align="left">SentioCore 🧠</h1>

###

<p align="left">A deployable multilingual sentiment & intent intelligence library — written in Python, accelerated with Cython, served via FastAPI.</p>

###

<h2 align="left">About this project</h2>

###

<p align="left">✨ Built for the SentioCore Industry-Level NLP Problem Statement<br>⚡ Cython-compiled core for production-grade speed<br>🎯 Sentiment classification + entity extraction (PRODUCT, AMOUNT, ACTION)<br>🔌 REST microservice with auto-generated API docs<br>🐳 Docker-ready, CI-ready, pip-installable</p>

###

<h2 align="left">Quick Start</h2>

###

```bash
pip install sentiocore
```

```python
from sentiocore import Analyzer

a = Analyzer()
result = a.analyze("This product is amazing! I want to buy more.")
print(result)
# {'sentiment': 'Positive', 'score': 0.94, 'entities': [...], 'tokens': [...]}
```

###

<h2 align="left">Tech Stack</h2>

###

<div align="left">
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg" height="40" alt="python logo" />
  <img width="12" />
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg" height="40" alt="cython logo" />
  <img width="12" />
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/scikitlearn/scikitlearn-original.svg" height="40" alt="scikit-learn logo" />
  <img width="12" />
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/numpy/numpy-original.svg" height="40" alt="numpy logo" />
  <img width="12" />
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pandas/pandas-original.svg" height="40" alt="pandas logo" />
  <img width="12" />
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/fastapi/fastapi-original.svg" height="40" alt="fastapi logo" />
  <img width="12" />
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg" height="40" alt="docker logo" />
  <img width="12" />
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/githubactions/githubactions-original.svg" height="40" alt="github actions logo" />
  <img width="12" />
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pytest/pytest-original.svg" height="40" alt="pytest logo" />
</div>

###

<h2 align="left">Architecture</h2>

###

<p align="left"><strong>Three-layer design with one-way dependency:</strong></p>

###

<h2 align="left">Features</h2>

###

<p align="left">✅ Sentiment classification (positive / negative)<br>✅ Confidence scores using sigmoid-calibrated decision values<br>✅ Entity extraction (PRODUCT, AMOUNT, ACTION) via compiled regex<br>✅ Single + batch inference modes<br>✅ Lazy + cached model loading<br>✅ REST microservice with /analyze, /batch, /health endpoints<br>✅ Auto-generated OpenAPI docs at /docs</p>

###

<h2 align="left">REST API</h2>

###

```bash
pip install sentiocore[service]
uvicorn service.main:app --port 8001
```

Then visit http://localhost:8001/docs for interactive API documentation.

###

<h2 align="left">MERN Backend (Node + Express + MongoDB)</h2>

###

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Backend runs on `http://localhost:5000`.
It forwards inference requests to FastAPI model service at `FASTAPI_BASE_URL` (default: `http://127.0.0.1:8001`).

Endpoints:
- `GET /health`
- `POST /analyze` with `{ "text": "..." }`
- `POST /batch` with `{ "texts": ["...", "..."] }`
- `GET /history?limit=20`

###

<h2 align="left">React Frontend (MERN-style UI)</h2>

###

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend runs on `http://localhost:5173` and calls the backend at `VITE_API_BASE_URL` (default: `http://127.0.0.1:5000`).

### Full flow

`Frontend (React :5173) -> Backend Gateway (Express :5000) -> Model Service (FastAPI :8001) -> Backend -> Frontend`

### Frontend features

- Single text sentiment analysis
- Batch sentiment analysis (one line = one input)
- API health check status
- Result cards and table for sentiment, confidence, and entities

###

<h2 align="left">Performance Targets</h2>

###

| Metric | Target |
|---|---|
| Classification F1 | ≥ 0.85 |
| Single-text latency | ≤ 8 ms |
| Batch throughput | ≥ 500 texts/sec |
| Docker image size | ≤ 300 MB |
| Test coverage | ≥ 90% |
| Cold start time | ≤ 2 s |

###

<h2 align="left">License</h2>

###

<p align="left">MIT</p>
