import json
from typing import List
from app.core.config import settings
from app.schemas import AnalysisInput, DetoxMission, GeneratePlanAnalysis, PrimaryPlatform
from app.services.fallback_plans import get_fallback_plan


class LLMService:
    def __init__(self):
        self.client = None
        if settings.GEMINI_API_KEY:
            try:
                from google import genai
                self.client = genai.Client(api_key=settings.GEMINI_API_KEY)
            except Exception:
                self.client = None

    def generate_plan(self, input_data: AnalysisInput, analysis: GeneratePlanAnalysis) -> tuple[str, List[DetoxMission]]:
        if not self.client:
            return "fallback", get_fallback_plan(analysis.persona_name, input_data.primary_platform)

        prompt = f"""
Kamu adalah AI Detox Coach untuk aplikasi DetoxNet. Buatkan rencana detoks digital 7 hari yang sangat personal, realistis, dan penuh empati untuk mahasiswa/pelajar di Indonesia.
Bahasa: Bahasa Indonesia yang hangat, bersahabat, tanpa nada menghakimi, dan TANPA klaim diagnosis medis.

Profil Pengguna:
- Persona: {analysis.persona_name}
- Skor Wellbeing: {analysis.wellbeing_score}/100
- Tingkat Risiko: {analysis.risk_level.value}
- Platform Utama: {input_data.primary_platform.value}
- Pemicu Utama (Top Triggers): {', '.join(analysis.top_triggers)}
- Durasi Layar: {input_data.daily_screen_time_hours} jam (Medsos: {input_data.social_media_hours} jam)
- Jam Tidur: {input_data.sleep_hours} jam (Late-night scrolling: level {input_data.late_night_scrolling}/5)

Kembalikan persis JSON Array 7 objek dengan atribut:
- day: int (1 sampai 7 urut)
- title: string ringkas
- description: string aksi nyata hari itu
- offline_alternative: string kegiatan luring alternatif
- estimated_minutes: int (durasi 5 - 45 menit)
"""
        try:
            response = self.client.models.generate_content(
                model=settings.GEMINI_MODEL,
                contents=prompt,
                config={
                    "response_mime_type": "application/json",
                    "temperature": 0.4,
                },
            )
            data = json.loads(response.text)
            missions = []
            for item in data:
                missions.append(
                    DetoxMission(
                        day=item["day"],
                        title=item["title"],
                        description=item["description"],
                        offline_alternative=item["offline_alternative"],
                        estimated_minutes=item["estimated_minutes"],
                    )
                )
            if len(missions) == 7:
                return "gemini", missions
        except Exception:
            pass

        return "fallback", get_fallback_plan(analysis.persona_name, input_data.primary_platform)


llm_service = LLMService()
