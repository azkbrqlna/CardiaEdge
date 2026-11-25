import { mockAnalyze, mockGeneratePlan, mockSimulate } from './mockApi';
import type {
  AnalysisResult,
  HealthCheckResponse,
  RecoveryPlanResponse,
  ScanMetricsInput,
  SimulateRequest,
  SimulateResponse,
} from './types';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:8000';

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_API === 'true';

export const apiClient = {
  async checkHealth(): Promise<HealthCheckResponse> {
    if (USE_MOCK) {
      return {
        status: 'ok',
        models_loaded: true,
        model_version: 'mock-2026',
        llm_configured: false,
      };
    }
    try {
      const res = await fetch(`${API_BASE_URL}/health`, { method: 'GET' });
      if (!res.ok) throw new Error('Health check gagal');
      return (await res.json()) as HealthCheckResponse;
    } catch {
      return {
        status: 'error',
        models_loaded: false,
        model_version: 'unknown',
        llm_configured: false,
      };
    }
  },

  async analyze(input: ScanMetricsInput, signal?: AbortSignal): Promise<AnalysisResult> {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      return mockAnalyze(input);
    }

    const res = await fetch(`${API_BASE_URL}/api/v1/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      signal,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error?.message || 'Gagal menganalisis metrik otonom.');
    }
    return (await res.json()) as AnalysisResult;
  },

  async simulate(req: SimulateRequest, signal?: AbortSignal): Promise<SimulateResponse> {
    if (USE_MOCK) {
      return mockSimulate(req);
    }

    const res = await fetch(`${API_BASE_URL}/api/v1/simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
      signal,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error?.message || 'Gagal mensimulasikan skenario pemulihan.');
    }
    return (await res.json()) as SimulateResponse;
  },

  async generatePlan(
    input: ScanMetricsInput,
    analysis: AnalysisResult,
    signal?: AbortSignal,
  ): Promise<RecoveryPlanResponse> {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 250));
      return mockGeneratePlan(analysis.profile_name);
    }

    const res = await fetch(`${API_BASE_URL}/api/v1/generate-plan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        input,
        analysis: {
          profile_name: analysis.profile_name,
          stress_score: analysis.stress_score,
          sympathetic_pct: analysis.sympathetic_pct,
          risk_level: analysis.risk_level,
          top_triggers: analysis.top_triggers,
        },
      }),
      signal,
    });

    if (!res.ok) {
      return mockGeneratePlan(analysis.profile_name);
    }
    return (await res.json()) as RecoveryPlanResponse;
  },
};
