from __future__ import annotations

from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, HTTPException, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.rate_limit import InMemoryRateLimiter
from app.schemas import (
    AnalysisResult,
    GeneratePlanRequest,
    HealthResponse,
    RecoveryPlanResponse,
    ScanMetricsInput,
    SimulateRequest,
    SimulateResponse,
)
from app.services.llm_service import RecoveryCoachService
from app.services.ml_service import AutonomicMLService


def _error_response(status_code: int, code: str, message: str) -> JSONResponse:
    return JSONResponse(
        status_code=status_code,
        content={"error": {"code": code, "message": message}},
    )


def _format_validation_message(exc: RequestValidationError) -> str:
    errors = exc.errors()
    if not errors:
        return "Input yang dikirim tidak memenuhi rentang atau format yang valid."
    first = errors[0]
    loc = ".".join(str(part) for part in first.get("loc", []) if part != "body")
    msg = str(first.get("msg", "nilai tidak valid"))
    if loc:
        return f"Nilai pada '{loc}' tidak valid: {msg}."
    return f"Input tidak valid: {msg}."


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.ml_service = None
    app.state.coach_service = RecoveryCoachService(
        api_key=settings.GEMINI_API_KEY,
        model_name=settings.GEMINI_MODEL,
        timeout_seconds=15.0,
        max_retries=1,
    )
    app.state.analyze_limiter = InMemoryRateLimiter(settings.RATE_LIMIT_ANALYZE_PER_MINUTE)
    app.state.plan_limiter = InMemoryRateLimiter(settings.RATE_LIMIT_PLAN_PER_MINUTE)

    try:
        app.state.ml_service = AutonomicMLService()
    except Exception:
        app.state.ml_service = None

    yield


app = FastAPI(
    title="CardiaEdge AI Service",
    version="1.0.0",
    description="Stateless HRV ML & Autonomic Recovery Coach API (no video/image storage).",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_request: Request, exc: RequestValidationError) -> JSONResponse:
    return _error_response(
        status.HTTP_422_UNPROCESSABLE_ENTITY,
        "VALIDATION_ERROR",
        _format_validation_message(exc),
    )


@app.exception_handler(HTTPException)
async def http_exception_handler(_request: Request, exc: HTTPException) -> JSONResponse:
    if isinstance(exc.detail, dict) and "error" in exc.detail:
        return JSONResponse(status_code=exc.status_code, content=exc.detail)
    code = "RATE_LIMITED" if exc.status_code == status.HTTP_429_TOO_MANY_REQUESTS else "HTTP_ERROR"
    return _error_response(exc.status_code, code, str(exc.detail))


@app.exception_handler(Exception)
async def global_exception_handler(_request: Request, _exc: Exception) -> JSONResponse:
    return _error_response(
        status.HTTP_500_INTERNAL_SERVER_ERROR,
        "INTERNAL_ERROR",
        "Terjadi kendala internal pada layanan AI. Silakan coba lagi.",
    )


def _require_ml_service(request: Request) -> AutonomicMLService:
    service = getattr(request.app.state, "ml_service", None)
    if service is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "error": {
                    "code": "MODEL_NOT_READY",
                    "message": "Model AI belum siap. Silakan coba lagi beberapa saat.",
                }
            },
        )
    return service


@app.get("/health", response_model=HealthResponse)
def health_check(request: Request) -> HealthResponse:
    ml_service = getattr(request.app.state, "ml_service", None)
    coach_service = getattr(request.app.state, "coach_service", None)
    return HealthResponse(
        status="ok",
        models_loaded=ml_service is not None,
        model_version=ml_service.model_version if ml_service is not None else "unavailable",
        llm_configured=bool(coach_service and coach_service.is_configured),
    )


@app.post("/api/v1/analyze", response_model=AnalysisResult)
def analyze_metrics(payload: ScanMetricsInput, request: Request) -> AnalysisResult:
    request.app.state.analyze_limiter.check(request)
    ml_service = _require_ml_service(request)
    return ml_service.analyze(payload)


@app.post("/api/v1/simulate", response_model=SimulateResponse)
def simulate_recovery(payload: SimulateRequest, request: Request) -> SimulateResponse:
    request.app.state.analyze_limiter.check(request)
    ml_service = _require_ml_service(request)
    return ml_service.simulate(payload)


@app.post("/api/v1/generate-plan", response_model=RecoveryPlanResponse)
async def generate_recovery_plan(payload: GeneratePlanRequest, request: Request) -> RecoveryPlanResponse:
    request.app.state.plan_limiter.check(request)
    coach_service: RecoveryCoachService = request.app.state.coach_service
    return await coach_service.generate_plan(payload)
