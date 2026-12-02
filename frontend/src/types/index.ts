export type ResourceType = 'water' | 'power' | 'internet';
export type SimulationTime = 'during_hours' | 'near_end' | 'after_hours';
export type Severity = 'normal' | 'warning' | 'critical';

export interface AppSettings {
  autoPilot: boolean;
  simulationTime: SimulationTime;
  facilityName: string;
  waterTariffPerUnit: number;
  powerTariffPerUnit: number;
  internetTariffPerUnit: number;
  waterWasteMultiplier: number;
  powerWasteMultiplier: number;
  internetIdleThresholdMin: number;
  internetBandwidthThresholdMbps: number;
  peakPowerAllowanceW: number;
}

export interface ResourceItem {
  id: string;
  name: string;
  type: ResourceType;
  zone: string;
  unit: string;
  normal_rate: number;
  current_value: number;
  status: 'open' | 'closed';
  usage_status: string;
  idle_minutes: number;
  is_custom: number;
  updated_at: string;
}

export interface AlertItem {
  id: number;
  resource_id: string;
  resource_name: string;
  resource_type: ResourceType;
  severity: Severity;
  reading_value: number;
  unit: string;
  idle_minutes: number;
  simulation_time: SimulationTime;
  estimated_loss: number;
  saved_amount: number;
  action_taken: number;
  action_label: string;
  resolution_method: string | null;
  summary: string;
  is_replaced: number;
  acknowledged: number;
  created_at: string;
}

export interface ReadingHistoryItem {
  id: number;
  resource_id: string;
  resource_name: string;
  resource_type: ResourceType;
  value: number;
  unit: string;
  idle_minutes: number;
  simulation_time: SimulationTime;
  source: string;
  created_at: string;
}

export interface AgentDecision {
  status: Severity;
  actionText: string;
  estimatedLoss: number;
  financialSummary: string;
  lastAlertId: number | null;
  updatedAt: string;
}

export interface DashboardState {
  settings: AppSettings;
  activeWasteCount: number;
  agentDecision: AgentDecision;
  kpis: {
    totalSavings: number;
    totalActiveLoss: number;
    water: {
      totalFlow: number;
      openCount: number;
      closedCount: number;
      totalCount: number;
      savings: number;
      summaryLabel: string;
    };
    power: {
      totalLoad: number;
      openCount: number;
      closedCount: number;
      totalCount: number;
      savings: number;
      summaryLabel: string;
    };
    internet: {
      totalMbps: number;
      idleConnectedCount: number;
      disconnectedCount: number;
      totalCount: number;
      savings: number;
      summaryLabel: string;
      cardSubLabel: string;
    };
  };
  financialChart: Array<{
    name: string;
    type: ResourceType;
    activeLoss: number;
    savings: number;
  }>;
  resources: ResourceItem[];
  alerts: AlertItem[];
  readingsHistory: ReadingHistoryItem[];
}

export interface FinancialReportData {
  generatedAt: string;
  facilityName: string;
  breakdown: {
    rows: Array<{
      type: ResourceType;
      label: string;
      stoppedLoss: number;
      activeLoss: number;
      savings: number;
    }>;
    totals: {
      stoppedLoss: number;
      activeLoss: number;
      savings: number;
    };
  };
  documentedActions: Array<{
    id: number;
    resource_name: string;
    resource_type: ResourceType;
    action_label: string;
    saved_amount: number;
    resolution_method: string | null;
    created_at: string;
  }>;
  snapshots: Array<{
    id: number;
    title: string;
    total_saved: number;
    total_active_loss: number;
    created_at: string;
  }>;
}
