from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.rate_limit import InMemoryRateLimiter
from app.schemas import (
    AnalysisInput,
    AnalysisResponse,
    BaselineModifiedSummary,
    GeneratePlanRequest,
    GeneratePlanResponse,
    SimulateRequest,
    SimulateResponse,
)
from app.services.llm_service import llm_service
from app.services.ml_service import (
    calculate_radar_metrics,
    calculate_top_triggers,
    determine_risk_level,
    ml_service,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Inisialisasi model ML saat startup
    ml_service.load_models()
    yield


app = FastAPI(
    title="DetoxNet API",
    version="1.0.0",
    description="Backend API untuk inferensi AI, simulasi kebiasaan, dan pembuatan rencana detoks personal.",
    lifespan=lifespan,
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

# Rate Limiters
analyze_limiter = InMemoryRateLimiter(settings.RATE_LIMIT_ANALYZE_PER_MINUTE)
plan_limiter = InMemoryRateLimiter(settings.RATE_LIMIT_PLAN_PER_MINUTE)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = exc.errors()
    first_error = errors[0] if errors else {}
    msg = first_error.get("msg", "Input data tidak valid.")
    # Hilangkan prefix 'Value error, ' dari Pydantic jika ada
    if msg.startswith("Value error, "):
        msg = msg[len("Value error, "):]
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"error": {"code": "VALIDATION_ERROR", "message": msg}},
    )


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    if isinstance(exc.detail, dict) and "error" in exc.detail:
        return JSONResponse(status_code=exc.status_code, content=exc.detail)
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": {"code": "HTTP_ERROR", "message": str(exc.detail)}},
    )


@app.get("/health")
async def health_check():
    return {
        "status": "ok",
        "models_loaded": ml_service.models_loaded,
        "model_version": "2026-12-01",
        "llm_configured": bool(settings.GEMINI_API_KEY),
    }


@app.post("/api/v1/analyze", response_model=AnalysisResponse)
async def analyze_habits(data: AnalysisInput, request: Request):
    analyze_limiter.check(request)
    persona_id, persona_name, persona_summary, wellbeing_score = ml_service.predict(data)
    radar = calculate_radar_metrics(data)
    top_triggers = calculate_top_triggers(data)
    risk_level, show_help = determine_risk_level(wellbeing_score, data.stress_level, data.sleep_hours)

    return AnalysisResponse(
        persona_id=persona_id,
        persona_name=persona_name,
        persona_summary=persona_summary,
        wellbeing_score=wellbeing_score,
        risk_level=risk_level,
        radar_metrics=radar,
        top_triggers=top_triggers,
        show_professional_help=show_help,
    )


@app.post("/api/v1/simulate", response_model=SimulateResponse)
async def simulate_habits(payload: SimulateRequest, request: Request):
    analyze_limiter.check(request)
    # Baseline
    b_pid, b_name, _, b_score = ml_service.predict(payload.baseline)
    b_risk, _ = determine_risk_level(b_score, payload.baseline.stress_level, payload.baseline.sleep_hours)

    # Modified
    m_pid, m_name, _, m_score = ml_service.predict(payload.modified)
    m_risk, _ = determine_risk_level(m_score, payload.modified.stress_level, payload.modified.sleep_hours)
    m_radar = calculate_radar_metrics(payload.modified)

    delta = round(m_score - b_score, 1)
    risk_changed = b_risk != m_risk

    return SimulateResponse(
        baseline=BaselineModifiedSummary(
            wellbeing_score=b_score,
            risk_level=b_risk,
            persona_name=b_name,
        ),
        modified=BaselineModifiedSummary(
            wellbeing_score=m_score,
            risk_level=m_risk,
            persona_name=m_name,
            radar_metrics=m_radar,
        ),
        delta_score=delta,
        risk_changed=risk_changed,
    )


@app.post("/api/v1/generate-plan", response_model=GeneratePlanResponse)
async def generate_detox_plan(payload: GeneratePlanRequest, request: Request):
    plan_limiter.check(request)
    source, plan = llm_service.generate_plan(payload.input, payload.analysis)
    return GeneratePlanResponse(source=source, plan=plan)
