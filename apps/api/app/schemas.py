from __future__ import annotations

from typing import List, Literal
from pydantic import BaseModel, ConfigDict, Field, model_validator

ActivityContext = Literal[
    "Istirahat",
    "Kerja/Belajar",
    "Setelah Kafein",
    "Kurang Tidur",
    "Pasca Olahraga",
]
RiskLevel = Literal["Low", "Moderate", "High", "Severe"]
PlanSource = Literal["gemini", "fallback"]


class ScanMetricsInput(BaseModel):
    model_config = ConfigDict(extra="ignore")

    heart_rate_bpm: float = Field(..., ge=40, le=180, allow_inf_nan=False)
    rmssd_ms: float = Field(..., ge=5, le=150, allow_inf_nan=False)
    sdnn_ms: float = Field(..., ge=8, le=180, allow_inf_nan=False)
    pnn50_pct: float = Field(..., ge=0, le=80, allow_inf_nan=False)
    lf_hf_ratio: float = Field(..., ge=0.2, le=8.0, allow_inf_nan=False)
    signal_quality: int = Field(..., ge=0, le=100)
    irregular_rhythm_flag: bool = False
    sleep_hours: float = Field(..., ge=2, le=12, allow_inf_nan=False)
    caffeine_cups: int = Field(..., ge=0, le=8)
    activity_context: ActivityContext


class AutonomicRadar(BaseModel):
    vagal_tone: int = Field(..., ge=0, le=100)
    autonomic_balance: int = Field(..., ge=0, le=100)
    cardiac_calm: int = Field(..., ge=0, le=100)
    recovery_readiness: int = Field(..., ge=0, le=100)


class AnalysisResult(BaseModel):
    profile_id: int
    profile_name: str
    profile_summary: str
    stress_score: float = Field(..., ge=0, le=100)
    sympathetic_pct: int = Field(..., ge=0, le=100)
    parasympathetic_pct: int = Field(..., ge=0, le=100)
    risk_level: RiskLevel
    radar_metrics: AutonomicRadar
    top_triggers: List[str]
    show_professional_help: bool
    disclaimer: str


class SimulateRequest(BaseModel):
    baseline: ScanMetricsInput
    modified: ScanMetricsInput


class SimulateBaselineSummary(BaseModel):
    stress_score: float
    risk_level: RiskLevel
    profile_name: str
    sympathetic_pct: int


class SimulateModifiedSummary(BaseModel):
    stress_score: float
    risk_level: RiskLevel
    profile_name: str
    sympathetic_pct: int
    radar_metrics: AutonomicRadar


class SimulateResponse(BaseModel):
    baseline: SimulateBaselineSummary
    modified: SimulateModifiedSummary
    delta_score: float
    risk_changed: bool


class PlanAnalysisInput(BaseModel):
    model_config = ConfigDict(extra="ignore")

    profile_name: str = Field(..., min_length=1, max_length=100)
    stress_score: float = Field(..., ge=0, le=100, allow_inf_nan=False)
    sympathetic_pct: int = Field(..., ge=0, le=100)
    risk_level: RiskLevel
    top_triggers: List[str] = Field(default_factory=list, max_length=10)


class GeneratePlanRequest(BaseModel):
    input: ScanMetricsInput
    analysis: PlanAnalysisInput


class ImmediateAction(BaseModel):
    title: str = Field(..., min_length=3, max_length=120)
    technique: str = Field(..., min_length=2, max_length=80)
    duration_minutes: int = Field(..., ge=3, le=5)
    steps: List[str] = Field(..., min_length=3, max_length=4)
    rationale: str = Field(..., min_length=5, max_length=400)


class PlanDay(BaseModel):
    day: int = Field(..., ge=1, le=7)
    title: str = Field(..., min_length=3, max_length=120)
    description: str = Field(..., min_length=5, max_length=500)
    breathing_technique: str = Field(..., min_length=2, max_length=80)
    estimated_minutes: int = Field(..., ge=1, le=60)


class LLMPlanPayload(BaseModel):
    """Schema structured output dari Gemini (dan validasi sebelum dikembalikan ke klien)."""

    immediate_action: ImmediateAction
    plan: List[PlanDay] = Field(..., min_length=7, max_length=7)

    @model_validator(mode="after")
    def validate_unique_days(self) -> "LLMPlanPayload":
        days = {item.day for item in self.plan}
        if days != {1, 2, 3, 4, 5, 6, 7}:
            raise ValueError("Rencana pemulihan wajib berisi tepat hari 1 hingga 7 tanpa duplikasi.")
        self.plan = sorted(self.plan, key=lambda item: item.day)
        return self


class RecoveryPlanResponse(LLMPlanPayload):
    source: PlanSource


class HealthResponse(BaseModel):
    status: str
    models_loaded: bool
    model_version: str
    llm_configured: bool


class ErrorDetail(BaseModel):
    code: str
    message: str


class ErrorResponse(BaseModel):
    error: ErrorDetail
