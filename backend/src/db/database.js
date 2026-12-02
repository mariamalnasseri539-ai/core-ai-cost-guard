const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_SETTINGS = {
  autoPilot: false,
  simulationTime: 'after_hours', // 'during_hours' | 'near_end' | 'after_hours'
  facilityName: 'المقر الرئيسي — برج شراع للأعمال',
  waterTariffPerUnit: 12 / 18.5, // ~0.648648 USD per L/min event
  powerTariffPerUnit: 76.8 / 4600, // ~0.016695 USD per Watt event
  internetTariffPerUnit: 0.9, // 0.9 USD per Mbps event
  waterWasteMultiplier: 1.5,
  powerWasteMultiplier: 1.2,
  internetIdleThresholdMin: 30,
  internetBandwidthThresholdMbps: 45,
  peakPowerAllowanceW: 5000
};

const SEED_RESOURCES = [
  // Water valves
  {
    id: 'water-kitchen',
    name: 'صمام مياه المطبخ',
    type: 'water',
    zone: 'المطبخ',
    unit: 'لتر/دقيقة',
    normalRate: 4,
    currentValue: 3.2,
    status: 'open',
    usageStatus: 'نشط',
    idleMinutes: 0,
    isCustom: 0
  },
  {
    id: 'water-restrooms',
    name: 'صمام مياه دورات المياه',
    type: 'water',
    zone: 'دورات المياه',
    unit: 'لتر/دقيقة',
    normalRate: 6,
    currentValue: 5.5,
    status: 'open',
    usageStatus: 'نشط',
    idleMinutes: 0,
    isCustom: 0
  },
  // Power breakers
  {
    id: 'power-meeting',
    name: 'قاطع قاعة الاجتماعات',
    type: 'power',
    zone: 'قاعة الاجتماعات',
    unit: 'واط',
    normalRate: 1200,
    currentValue: 1150,
    status: 'open',
    usageStatus: 'نشط',
    idleMinutes: 0,
    isCustom: 0
  },
  {
    id: 'power-admin',
    name: 'قاطع المكاتب الإدارية',
    type: 'power',
    zone: 'المكاتب الإدارية',
    unit: 'واط',
    normalRate: 2500,
    currentValue: 1850,
    status: 'open',
    usageStatus: 'نشط',
    idleMinutes: 0,
    isCustom: 0
  },
  // Internet / PCs
  {
    id: 'pc-demo-01',
    name: 'PC-DEMO-01',
    type: 'internet',
    zone: 'قسم تجريبي 1',
    unit: 'Mbps',
    normalRate: 10,
    currentValue: 2.4,
    status: 'open',
    usageStatus: 'نشط',
    idleMinutes: 0,
    isCustom: 0
  },
  {
    id: 'pc-demo-02',
    name: 'PC-DEMO-02',
    type: 'internet',
    zone: 'قسم تجريبي 2',
    unit: 'Mbps',
    normalRate: 10,
    currentValue: 1.8,
    status: 'open',
    usageStatus: 'نشط',
    idleMinutes: 0,
    isCustom: 0
  },
  {
    id: 'pc-demo-03',
    name: 'PC-DEMO-03',
    type: 'internet',
    zone: 'قسم تجريبي 3',
    unit: 'Mbps',
    normalRate: 10,
    currentValue: 3.1,
    status: 'open',
    usageStatus: 'نشط',
    idleMinutes: 0,
    isCustom: 0
  },
  {
    id: 'pc-demo-04',
    name: 'PC-DEMO-04',
    type: 'internet',
    zone: 'قسم تجريبي 4',
    unit: 'Mbps',
    normalRate: 10,
    currentValue: 4.0,
    status: 'open',
    usageStatus: 'نشط',
    idleMinutes: 0,
    isCustom: 0
  }
];

function createDatabase(dbPath) {
  if (dbPath && dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new DatabaseSync(dbPath || ':memory:');
  db.exec('PRAGMA journal_mode = WAL;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS resources (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('water', 'power', 'internet')),
      zone TEXT NOT NULL,
      unit TEXT NOT NULL,
      normal_rate REAL NOT NULL,
      current_value REAL NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('open', 'closed')),
      usage_status TEXT NOT NULL DEFAULT 'نشط',
      idle_minutes INTEGER NOT NULL DEFAULT 0,
      is_custom INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      resource_id TEXT NOT NULL,
      resource_name TEXT NOT NULL,
      resource_type TEXT NOT NULL,
      severity TEXT NOT NULL CHECK(severity IN ('normal', 'warning', 'critical')),
      reading_value REAL NOT NULL,
      unit TEXT NOT NULL,
      idle_minutes INTEGER NOT NULL DEFAULT 0,
      simulation_time TEXT NOT NULL,
      estimated_loss REAL NOT NULL DEFAULT 0,
      saved_amount REAL NOT NULL DEFAULT 0,
      action_taken INTEGER NOT NULL DEFAULT 0,
      action_label TEXT NOT NULL,
      resolution_method TEXT,
      summary TEXT NOT NULL,
      is_replaced INTEGER NOT NULL DEFAULT 0,
      acknowledged INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS readings_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      resource_id TEXT NOT NULL,
      resource_name TEXT NOT NULL,
      resource_type TEXT NOT NULL,
      value REAL NOT NULL,
      unit TEXT NOT NULL,
      idle_minutes INTEGER NOT NULL DEFAULT 0,
      simulation_time TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'simulator',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS agent_state (
      id INTEGER PRIMARY KEY CHECK(id = 1),
      status TEXT NOT NULL,
      action_text TEXT NOT NULL,
      estimated_loss REAL NOT NULL DEFAULT 0,
      financial_summary TEXT NOT NULL,
      last_alert_id INTEGER,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS report_snapshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      total_saved REAL NOT NULL,
      total_active_loss REAL NOT NULL,
      breakdown_json TEXT NOT NULL,
      actions_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  function ensureInitialized() {
    const upsertSetting = db.prepare('INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?)');
    for (const [key, val] of Object.entries(DEFAULT_SETTINGS)) {
      upsertSetting.run(key, JSON.stringify(val));
    }

    const resCount = db.prepare('SELECT COUNT(*) as cnt FROM resources').get().cnt;
    if (resCount === 0) {
      seedResources();
    }

    const agentCount = db.prepare('SELECT COUNT(*) as cnt FROM agent_state').get().cnt;
    if (agentCount === 0) {
      resetAgentState();
    }
  }

  function seedResources() {
    const now = new Date().toISOString();
    const insertRes = db.prepare(`
      INSERT INTO resources (id, name, type, zone, unit, normal_rate, current_value, status, usage_status, idle_minutes, is_custom, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const r of SEED_RESOURCES) {
      insertRes.run(
        r.id, r.name, r.type, r.zone, r.unit,
        r.normalRate, r.currentValue, r.status,
        r.usageStatus, r.idleMinutes, r.isCustom, now
      );
    }
  }

  function resetAgentState() {
    const now = new Date().toISOString();
    db.prepare(`
      INSERT OR REPLACE INTO agent_state (id, status, action_text, estimated_loss, financial_summary, last_alert_id, updated_at)
      VALUES (1, ?, ?, ?, ?, NULL, ?)
    `).run(
      'normal',
      'مراقبة الموارد؛ لم تُدخل قراءة اختبار بعد.',
      0,
      'لا خسارة أو توفير مسجّل في هذه الجلسة.',
      now
    );
  }

  function getSettings() {
    const rows = db.prepare('SELECT key, value FROM app_settings').all();
    const result = { ...DEFAULT_SETTINGS };
    for (const row of rows) {
      try {
        result[row.key] = JSON.parse(row.value);
      } catch {
        result[row.key] = row.value;
      }
    }
    return result;
  }

  function updateSettings(patch) {
    const allowedKeys = new Set(Object.keys(DEFAULT_SETTINGS));
    const upsert = db.prepare('INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)');
    for (const [key, val] of Object.entries(patch)) {
      if (allowedKeys.has(key) && val !== undefined) {
        upsert.run(key, JSON.stringify(val));
      }
    }
    return getSettings();
  }

  function resetSession() {
    db.exec('DELETE FROM alerts;');
    db.exec('DELETE FROM readings_history;');
    db.exec('DELETE FROM resources;');
    seedResources();
    updateSettings({
      autoPilot: false,
      simulationTime: 'after_hours'
    });
    resetAgentState();
  }

  ensureInitialized();

  return {
    db,
    DEFAULT_SETTINGS,
    getSettings,
    updateSettings,
    resetAgentState,
    resetSession
  };
}

module.exports = {
  createDatabase,
  DEFAULT_SETTINGS,
  SEED_RESOURCES
};
