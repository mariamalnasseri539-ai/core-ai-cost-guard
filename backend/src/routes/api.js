const express = require('express');

function createApiRouter({ dbContext, engine, sseHub }) {
  const router = express.Router();
  const expectedApiKey = process.env.TELEMETRY_API_KEY || 'core-ai-demo-key-2026';

  function broadcastState(event = 'state_update') {
    const dashboard = engine.getDashboardState();
    sseHub.broadcast(event, dashboard);
    return dashboard;
  }

  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'C.O.R.E. AI — حارس التكاليف الذكي',
      version: '1.0.0',
      sseClients: sseHub.clientCount(),
      timestamp: new Date().toISOString()
    });
  });

  router.get('/stream', (req, res) => {
    sseHub.subscribe(req, res);
  });

  router.get('/dashboard', (_req, res) => {
    res.json(engine.getDashboardState());
  });

  router.get('/resources', (req, res) => {
    const { type } = req.query;
    const rows = type
      ? dbContext.db.prepare('SELECT * FROM resources WHERE type = ? ORDER BY is_custom ASC, id ASC').all(type)
      : dbContext.db.prepare('SELECT * FROM resources ORDER BY is_custom ASC, id ASC').all();
    res.json({ resources: rows });
  });

  router.post('/resources', (req, res) => {
    try {
      const { name, type, zone, normalRate } = req.body || {};
      if (!name || !['water', 'power', 'internet'].includes(type)) {
        return res.status(400).json({ error: 'يرجى تحديد اسم المورد ونوعه (water / power / internet).' });
      }
      const unitMap = { water: 'لتر/دقيقة', power: 'واط', internet: 'Mbps' };
      const defaultNormalMap = { water: 4, power: 2000, internet: 10 };
      const id = `${type}-node-${Date.now()}`;
      const now = new Date().toISOString();

      dbContext.db.prepare(`
        INSERT INTO resources (id, name, type, zone, unit, normal_rate, current_value, status, usage_status, idle_minutes, is_custom, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, 0, 'open', 'نشط', 0, 1, ?)
      `).run(
        id,
        String(name).trim(),
        type,
        (zone || 'منطقة مخصصة').trim(),
        unitMap[type],
        Number(normalRate) > 0 ? Number(normalRate) : defaultNormalMap[type],
        now
      );

      const resource = dbContext.db.prepare('SELECT * FROM resources WHERE id = ?').get(id);
      const dashboard = broadcastState('resource_created');
      res.status(201).json({ resource, dashboard });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  router.post('/resources/:id/toggle', (req, res) => {
    try {
      const result = engine.toggleResource(req.params.id);
      sseHub.broadcast('state_update', result.dashboard);
      res.json(result);
    } catch (err) {
      res.status(404).json({ error: err.message });
    }
  });

  router.post('/readings', (req, res) => {
    try {
      const { resourceId, resourceName, resourceType, zone, value, idleMinutes } = req.body || {};
      const result = engine.processReading({
        resourceId,
        resourceName,
        resourceType,
        zone,
        value,
        idleMinutes: Number(idleMinutes) || 0,
        source: 'manual_reading'
      });
      sseHub.broadcast('state_update', result.dashboard);
      res.status(201).json(result);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  // External IoT / BMS Webhook Endpoint
  router.post('/v1/telemetry/ingest', (req, res) => {
    const providedKey = req.headers['x-api-key'];
    if (providedKey !== expectedApiKey) {
      return res.status(401).json({ error: 'مفتاح API غير صالح (x-api-key).' });
    }
    try {
      const { deviceId, deviceName, resourceType, zone, value, idleMinutes, simulationTime } = req.body || {};
      const result = engine.processReading({
        resourceId: deviceId,
        resourceName: deviceName || deviceId,
        resourceType,
        zone,
        value,
        idleMinutes: Number(idleMinutes) || 0,
        simulationTimeOverride: simulationTime || null,
        source: 'iot_webhook'
      });
      sseHub.broadcast('telemetry_ingested', result.dashboard);
      res.status(201).json({
        accepted: true,
        alert: result.alert,
        resource: result.resource
      });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  router.post('/simulate/scenario', (req, res) => {
    try {
      const { scenario } = req.body || {};
      const result = engine.runScenario(scenario);
      sseHub.broadcast('state_update', result.dashboard);
      res.json(result);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  router.post('/actions/:alertId/execute', (req, res) => {
    try {
      const result = engine.executeManualAlertAction(req.params.alertId);
      sseHub.broadcast('state_update', result.dashboard);
      res.json(result);
    } catch (err) {
      res.status(404).json({ error: err.message });
    }
  });

  router.post('/alerts/:id/acknowledge', (req, res) => {
    try {
      const result = engine.acknowledgeAlert(req.params.id);
      sseHub.broadcast('state_update', result.dashboard);
      res.json(result);
    } catch (err) {
      res.status(404).json({ error: err.message });
    }
  });

  router.get('/alerts', (req, res) => {
    const { resourceType, severity } = req.query;
    let query = 'SELECT * FROM alerts WHERE 1=1';
    const params = [];
    if (resourceType && resourceType !== 'all') {
      query += ' AND resource_type = ?';
      params.push(resourceType);
    }
    if (severity && severity !== 'all') {
      query += ' AND severity = ?';
      params.push(severity);
    }
    query += ' ORDER BY id DESC LIMIT 100';
    const alerts = dbContext.db.prepare(query).all(...params);
    res.json({ alerts });
  });

  router.get('/settings', (_req, res) => {
    res.json({ settings: dbContext.getSettings() });
  });

  router.patch('/settings', (req, res) => {
    const settings = dbContext.updateSettings(req.body || {});
    const dashboard = broadcastState('settings_updated');
    res.json({ settings, dashboard });
  });

  router.get('/reports/financial', (_req, res) => {
    res.json(engine.getFinancialReport());
  });

  router.post('/reports/snapshot', (req, res) => {
    const { title } = req.body || {};
    const result = engine.saveReportSnapshot(title);
    res.status(201).json(result);
  });

  router.get('/reports/export', (req, res) => {
    const format = String(req.query.format || 'json').toLowerCase();
    const report = engine.getFinancialReport();

    if (format === 'csv') {
      const bom = '\uFEFF';
      const header = 'المورد,الخسارة التي أوقفت (USD),الخسارة النشطة (USD),التوفير (USD)\n';
      const lines = report.breakdown.rows
        .map((r) => `"${r.label}",${r.stoppedLoss.toFixed(2)},${r.activeLoss.toFixed(2)},${r.savings.toFixed(2)}`)
        .join('\n');
      const totalLine = `\n"الإجمالي",${report.breakdown.totals.stoppedLoss.toFixed(2)},${report.breakdown.totals.activeLoss.toFixed(2)},${report.breakdown.totals.savings.toFixed(2)}\n`;

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="core-ai-financial-report.csv"');
      return res.send(bom + header + lines + totalLine);
    }

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="core-ai-financial-report.json"');
    return res.send(JSON.stringify(report, null, 2));
  });

  router.post('/reset', (_req, res) => {
    engine.resetSession();
    const dashboard = broadcastState('session_reset');
    res.json({ ok: true, dashboard });
  });

  return router;
}

module.exports = { createApiRouter };
