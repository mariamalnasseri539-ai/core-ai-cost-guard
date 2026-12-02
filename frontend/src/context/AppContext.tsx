import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';
import type { AppSettings, DashboardState, ResourceType, SimulationTime } from '../types';

export interface ToastMessage {
  id: number;
  text: string;
  variant: 'info' | 'success' | 'warning' | 'danger';
}

interface AppContextValue {
  dashboard: DashboardState | null;
  loading: boolean;
  busy: boolean;
  connectedLive: boolean;
  reportOpen: boolean;
  setReportOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  pushToast: (text: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: number) => void;
  refresh: () => Promise<void>;
  toggleAutoPilot: () => Promise<void>;
  setSimulationTime: (time: SimulationTime) => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  runScenario: (scenario: string) => Promise<void>;
  submitReading: (payload: {
    resourceName: string;
    resourceType: ResourceType;
    zone?: string;
    value: number;
    idleMinutes?: number;
  }) => Promise<void>;
  createResource: (payload: {
    name: string;
    type: ResourceType;
    zone?: string;
    normalRate?: number;
  }) => Promise<void>;
  toggleResource: (id: string) => Promise<void>;
  executeAlertAction: (alertId: number) => Promise<void>;
  acknowledgeAlert: (alertId: number) => Promise<void>;
  resetSession: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [dashboard, setDashboard] = useState<DashboardState | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [connectedLive, setConnectedLive] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((text: string, variant: ToastMessage['variant'] = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-3), { id, text, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refresh = useCallback(async () => {
    try {
      const data = await api.getDashboard();
      setDashboard(data);
    } catch (err) {
      pushToast((err as Error).message, 'danger');
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    refresh();
    const unsubscribe = api.subscribeStream((nextState) => {
      setDashboard(nextState);
      setConnectedLive(true);
    });
    setConnectedLive(true);
    return () => {
      unsubscribe();
      setConnectedLive(false);
    };
  }, [refresh]);

  const wrapAction = useCallback(
    async <T,>(fn: () => Promise<T>, onSuccessToast?: (res: T) => { text: string; variant?: ToastMessage['variant'] } | null) => {
      setBusy(true);
      try {
        const res = await fn();
        if (onSuccessToast) {
          const t = onSuccessToast(res);
          if (t) pushToast(t.text, t.variant || 'info');
        }
      } catch (err) {
        pushToast((err as Error).message, 'danger');
      } finally {
        setBusy(false);
      }
    },
    [pushToast]
  );

  const toggleAutoPilot = async () => {
    if (!dashboard) return;
    const next = !dashboard.settings.autoPilot;
    await wrapAction(
      async () => {
        const res = await api.updateSettings({ autoPilot: next });
        setDashboard(res.dashboard);
        return res;
      },
      () => ({
        text: next ? 'تم تفعيل التدخل التلقائي للوكيل الذكي (AI Auto-Pilot)' : 'تم التحويل إلى الوضع اليدوي',
        variant: next ? 'success' : 'info'
      })
    );
  };

  const setSimulationTime = async (simulationTime: SimulationTime) => {
    await wrapAction(async () => {
      const res = await api.updateSettings({ simulationTime });
      setDashboard(res.dashboard);
      return res;
    });
  };

  const updateSettings = async (patch: Partial<AppSettings>) => {
    await wrapAction(
      async () => {
        const res = await api.updateSettings(patch);
        setDashboard(res.dashboard);
        return res;
      },
      () => ({ text: 'تم حفظ القواعد والإعدادات في قاعدة البيانات بنجاح', variant: 'success' })
    );
  };

  const runScenario = async (scenario: string) => {
    await wrapAction(
      async () => {
        const res = await api.runScenario(scenario);
        setDashboard(res.dashboard);
        return res;
      },
      (res) => {
        const sev = res.dashboard.agentDecision.status;
        if (sev === 'critical') {
          return {
            text: res.dashboard.settings.autoPilot
              ? `تدخّل الوكيل تلقائياً: ${res.dashboard.agentDecision.actionText}`
              : `تم رصد هدر حرج: ${res.dashboard.agentDecision.actionText}`,
            variant: res.dashboard.settings.autoPilot ? 'success' : 'warning'
          };
        }
        return { text: 'تم تحليل القراءة: الحالة طبيعية ولا تستدعي الإغلاق', variant: 'info' };
      }
    );
  };

  const submitReading = async (payload: {
    resourceName: string;
    resourceType: ResourceType;
    zone?: string;
    value: number;
    idleMinutes?: number;
  }) => {
    await wrapAction(
      async () => {
        const res = await api.submitReading(payload);
        setDashboard(res.dashboard);
        return res;
      },
      (res) => ({
        text: `تم تحليل قراءة "${payload.resourceName}" وتسجيلها (${res.dashboard.agentDecision.status === 'critical' ? 'هدر حرج' : res.dashboard.agentDecision.status === 'warning' ? 'تحذير' : 'طبيعي'})`,
        variant: res.dashboard.agentDecision.status === 'critical' ? 'warning' : 'success'
      })
    );
  };

  const createResource = async (payload: {
    name: string;
    type: ResourceType;
    zone?: string;
    normalRate?: number;
  }) => {
    await wrapAction(
      async () => {
        const res = await api.createResource(payload);
        setDashboard(res.dashboard);
        return res;
      },
      () => ({ text: `تمت إضافة المورد "${payload.name}" وحفظه في النظام`, variant: 'success' })
    );
  };

  const toggleResource = async (id: string) => {
    await wrapAction(
      async () => {
        const res = await api.toggleResource(id);
        setDashboard(res.dashboard);
        return res;
      },
      () => ({ text: 'تم تحديث حالة المورد وحفظها في الخادم', variant: 'info' })
    );
  };

  const executeAlertAction = async (alertId: number) => {
    await wrapAction(
      async () => {
        const res = await api.executeAlertAction(alertId);
        setDashboard(res.dashboard);
        return res;
      },
      () => ({ text: 'تم اعتماد وتنفيذ الإجراء وتوثيق الوفر المالي', variant: 'success' })
    );
  };

  const acknowledgeAlert = async (alertId: number) => {
    await wrapAction(async () => {
      const res = await api.acknowledgeAlert(alertId);
      setDashboard(res.dashboard);
      return res;
    });
  };

  const resetSession = async () => {
    await wrapAction(
      async () => {
        const res = await api.resetSession();
        setDashboard(res.dashboard);
        return res;
      },
      () => ({ text: 'تمت إعادة ضبط بيانات الجلسة بنجاح', variant: 'info' })
    );
  };

  return (
    <AppContext.Provider
      value={{
        dashboard,
        loading,
        busy,
        connectedLive,
        reportOpen,
        setReportOpen,
        toasts,
        pushToast,
        dismissToast,
        refresh,
        toggleAutoPilot,
        setSimulationTime,
        updateSettings,
        runScenario,
        submitReading,
        createResource,
        toggleResource,
        executeAlertAction,
        acknowledgeAlert,
        resetSession
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
