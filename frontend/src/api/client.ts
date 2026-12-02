import type { AppSettings, DashboardState, FinancialReportData, ResourceType } from '../types';

const API_BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {})
    },
    ...options
  });

  if (!res.ok) {
    let message = 'حدث خطأ في الاتصال بالخادم';
    try {
      const errData = await res.json();
      if (errData?.error) message = errData.error;
    } catch {
      // ignore json parse error
    }
    throw new Error(message);
  }

  return res.json();
}

export const api = {
  getDashboard: () => request<DashboardState>('/dashboard'),

  updateSettings: (patch: Partial<AppSettings>) =>
    request<{ settings: AppSettings; dashboard: DashboardState }>('/settings', {
      method: 'PATCH',
      body: JSON.stringify(patch)
    }),

  runScenario: (scenario: string) =>
    request<{ alert: unknown; resource: unknown; dashboard: DashboardState }>('/simulate/scenario', {
      method: 'POST',
      body: JSON.stringify({ scenario })
    }),

  submitReading: (payload: {
    resourceName: string;
    resourceType: ResourceType;
    zone?: string;
    value: number;
    idleMinutes?: number;
  }) =>
    request<{ alert: unknown; resource: unknown; dashboard: DashboardState }>('/readings', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  createResource: (payload: {
    name: string;
    type: ResourceType;
    zone?: string;
    normalRate?: number;
  }) =>
    request<{ resource: unknown; dashboard: DashboardState }>('/resources', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  toggleResource: (id: string) =>
    request<{ resource: unknown; dashboard: DashboardState }>(`/resources/${encodeURIComponent(id)}/toggle`, {
      method: 'POST'
    }),

  executeAlertAction: (alertId: number) =>
    request<{ alert: unknown; dashboard: DashboardState }>(`/actions/${alertId}/execute`, {
      method: 'POST'
    }),

  acknowledgeAlert: (alertId: number) =>
    request<{ alert: unknown; dashboard: DashboardState }>(`/alerts/${alertId}/acknowledge`, {
      method: 'POST'
    }),

  resetSession: () =>
    request<{ ok: boolean; dashboard: DashboardState }>('/reset', {
      method: 'POST'
    }),

  getFinancialReport: () => request<FinancialReportData>('/reports/financial'),

  saveReportSnapshot: (title?: string) =>
    request<{ snapshotId: number; report: FinancialReportData }>('/reports/snapshot', {
      method: 'POST',
      body: JSON.stringify({ title })
    }),

  subscribeStream: (onState: (state: DashboardState) => void) => {
    const es = new EventSource(`${API_BASE}/stream`);
    const handler = (event: MessageEvent) => {
      try {
        const parsed = JSON.parse(event.data) as DashboardState;
        onState(parsed);
      } catch {
        // ignore malformed event
      }
    };
    es.addEventListener('state_update', handler);
    es.addEventListener('telemetry_ingested', handler);
    es.addEventListener('settings_updated', handler);
    es.addEventListener('session_reset', handler);
    es.addEventListener('resource_created', handler);

    return () => es.close();
  }
};
