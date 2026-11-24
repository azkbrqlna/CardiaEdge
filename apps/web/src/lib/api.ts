import {
  AnalysisInput,
  AnalysisResult,
  DetoxPlanResponse,
  HealthCheckResponse,
  SimulateRequest,
  SimulateResponse,
} from './types';
import { mockAnalyze, mockGeneratePlan, mockSimulate } from './mockApi';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_API === 'true';

export const apiClient = {
  // Ping status backend & cold start warm-up
  async checkHealth(): Promise<HealthCheckResponse> {
    if (USE_MOCK) {
      return { status: 'ok', models_loaded: true, model_version: 'mock-2026', llm_configured: false };
    }
    try {
      const res = await fetch(`${API_BASE_URL}/health`, { method: 'GET' });
      if (!res.ok) throw new Error('Health check gagal');
      return await res.json();
    } catch {
      return { status: 'error', models_loaded: false, model_version: 'unknown', llm_configured: false };
    }
  },

  // Analisis kebiasaan digital
  async analyze(input: AnalysisInput): Promise<AnalysisResult> {
    if (USE_MOCK) {
      // Beri delay simulasi ringan 200ms
      await new Promise((r) => setTimeout(r, 200));
      return mockAnalyze(input);
    }

    const res = await fetch(`${API_BASE_URL}/api/v1/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || 'Gagal menganalisis kebiasaan.');
    }
    return await res.json();
  },

  // Simulasi perubahan What-If
  async simulate(req: SimulateRequest): Promise<SimulateResponse> {
    if (USE_MOCK) {
      return mockSimulate(req);
    }

    const res = await fetch(`${API_BASE_URL}/api/v1/simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || 'Gagal mensimulasikan perubahan.');
    }
    return await res.json();
  },

  // Pembuatan Rencana Detoks 7 Hari
  async generatePlan(input: AnalysisInput, analysis: AnalysisResult): Promise<DetoxPlanResponse> {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 400));
      return mockGeneratePlan(analysis.persona_name, input.primary_platform);
    }

    const res = await fetch(`${API_BASE_URL}/api/v1/generate-plan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        input,
        analysis: {
          persona_name: analysis.persona_name,
          wellbeing_score: analysis.wellbeing_score,
          risk_level: analysis.risk_level,
          top_triggers: analysis.top_triggers,
        },
      }),
    });

    if (!res.ok) {
      // Fallback lokal jika request gagal
      return mockGeneratePlan(analysis.persona_name, input.primary_platform);
    }
    return await res.json();
  },
};
