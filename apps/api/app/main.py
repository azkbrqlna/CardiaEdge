from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings

app = FastAPI(
    title="CardiaEdge AI Service",
    version="0.1.0",
    description="Stateless HRV ML & Autonomic Recovery Coach API (no video/image storage).",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "models_loaded": False,
        "model_version": "step-0-scaffold",
        "llm_configured": bool(settings.GEMINI_API_KEY),
    }
