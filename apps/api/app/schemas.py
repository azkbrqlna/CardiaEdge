from enum import Enum
from typing import List, Literal, Optional
from pydantic import BaseModel, Field, model_validator


class PrimaryPlatform(str, Enum):
    TIKTOK = "TikTok"
    INSTAGRAM = "Instagram"
    YOUTUBE = "YouTube"
    TWITTER = "X/Twitter"
    GAMING = "Gaming"


class RiskLevel(str, Enum):
    LOW = "Low"
    MODERATE = "Moderate"
    HIGH = "High"
    SEVERE = "Severe"


class AnalysisInput(BaseModel):
    daily_screen_time_hours: float = Field(..., ge=0.0, le=18.0, description="Total durasi layar harian (jam)")
    social_media_hours: float = Field(..., ge=0.0, le=16.0, description="Durasi media sosial harian (jam)")
    sleep_hours: float = Field(..., ge=2.0, le=12.0, description="Durasi tidur harian (jam)")
    late_night_scrolling: int = Field(..., ge=0, le=5, description="Frekuensi scrolling larut malam (0-5)")
    fomo_score: int = Field(..., ge=1, le=10, description="Tingkat ketakutan tertinggal / FOMO (1-10)")
    stress_level: int = Field(..., ge=1, le=10, description="Tingkat stres harian (1-10)")
    notifications_per_day: int = Field(..., ge=10, le=300, description="Perkiraan notifikasi ponsel per hari")
    primary_platform: PrimaryPlatform = Field(..., description="Aplikasi atau platform yang paling sering digunakan")

    @model_validator(mode="after")
    def validate_screen_time_consistency(self) -> "AnalysisInput":
        if self.social_media_hours > self.daily_screen_time_hours:
            raise ValueError("Waktu penggunaan media sosial tidak boleh melebihi total durasi layar harian.")
        return self


class RadarMetrics(BaseModel):
    sleep_health: int = Field(..., ge=0, le=100)
    screen_control: int = Field(..., ge=0, le=100)
    focus_stability: int = Field(..., ge=0, le=100)
    mental_calm: int = Field(..., ge=0, le=100)


class AnalysisResponse(BaseModel):
    persona_id: int
    persona_name: str
    persona_summary: str
    wellbeing_score: float
    risk_level: RiskLevel
    radar_metrics: RadarMetrics
    top_triggers: List[str]
    show_professional_help: bool
    disclaimer: str = "Hasil ini adalah refleksi diri, bukan diagnosis medis."


class BaselineModifiedSummary(BaseModel):
    wellbeing_score: float
    risk_level: RiskLevel
    persona_name: str
    radar_metrics: Optional[RadarMetrics] = None


class SimulateRequest(BaseModel):
    baseline: AnalysisInput
    modified: AnalysisInput


class SimulateResponse(BaseModel):
    baseline: BaselineModifiedSummary
    modified: BaselineModifiedSummary
    delta_score: float
    risk_changed: bool


class DetoxMission(BaseModel):
    day: int = Field(..., ge=1, le=7)
    title: str
    description: str
    offline_alternative: str
    estimated_minutes: int = Field(..., ge=1, le=120)


class GeneratePlanAnalysis(BaseModel):
    persona_name: str
    wellbeing_score: float
    risk_level: RiskLevel
    top_triggers: List[str]


class GeneratePlanRequest(BaseModel):
    input: AnalysisInput
    analysis: GeneratePlanAnalysis


class GeneratePlanResponse(BaseModel):
    source: Literal["gemini", "fallback"]
    plan: List[DetoxMission]


class ErrorDetail(BaseModel):
    code: str
    message: str


class ErrorResponse(BaseModel):
    error: ErrorDetail
