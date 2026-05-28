# FastAPI service that wraps the SentioCore Analyzer
# Lets anyone use the library over HTTP

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

from sentiocore import Analyzer


# Create the FastAPI app
app = FastAPI(
    title="SentioCore",
    description="Sentiment & Intent Analysis API",
    version="0.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create one analyzer that all requests will use (loads model once)
analyzer = Analyzer()


# ---- Request shapes (what the user sends) ----

class AnalyzeRequest(BaseModel):
    text: str


class BatchRequest(BaseModel):
    texts: List[str]


# ---- Endpoints (the URLs users can call) ----

@app.get("/health")
def health():
    """Simple check to see if the server is alive."""
    return {"status": "ok"}


@app.post("/analyze")
def analyze(request: AnalyzeRequest):
    """Analyze a single piece of text."""
    try:
        result = analyzer.analyze(request.text)
        return result
    except TypeError as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/batch")
def batch_analyze(request: BatchRequest):
    """Analyze many pieces of text at once (up to 512)."""
    if len(request.texts) > 512:
        raise HTTPException(
            status_code=400,
            detail="Maximum 512 texts per batch"
        )
    try:
        results = analyzer.batch_analyze(request.texts)
        return {"results": results, "count": len(results)}
    except TypeError as e:
        raise HTTPException(status_code=400, detail=str(e))
