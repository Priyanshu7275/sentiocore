# ─────────────────────────────────────────────────────────────
# Stage 1: Build the wheel from source
# ─────────────────────────────────────────────────────────────
FROM python:3.10-slim AS builder

# Install build tools needed to compile Cython
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    g++ \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /build

# Copy source files needed for the build
COPY pyproject.toml setup.py README.md ./
COPY sentiocore/ ./sentiocore/
COPY models/ ./models/

# Install build tool and create the wheel
RUN pip install --no-cache-dir build && \
    python -m build --wheel


# ─────────────────────────────────────────────────────────────
# Stage 2: Lean runtime image
# ─────────────────────────────────────────────────────────────
FROM python:3.10-slim AS runtime

WORKDIR /app

# Copy the wheel from the builder stage
COPY --from=builder /build/dist/*.whl /tmp/

# Install the wheel and FastAPI dependencies
RUN pip install --no-cache-dir /tmp/*.whl && \
    pip install --no-cache-dir fastapi uvicorn pydantic && \
    rm /tmp/*.whl

# Copy model files to where _core modules expect them
COPY models/ /usr/local/lib/python3.10/site-packages/models/

# Copy the FastAPI service code
COPY service/ /app/service/

# Expose the port FastAPI will listen on
EXPOSE 8000

# Run the FastAPI server when container starts
CMD ["uvicorn", "service.main:app", "--host", "0.0.0.0", "--port", "8000"]