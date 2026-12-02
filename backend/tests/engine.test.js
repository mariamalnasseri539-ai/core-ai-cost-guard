const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/server');

describe('C.O.R.E. AI Backend Engine & REST API', () => {
  let server;
  let baseUrl;
  let appInstance;

  beforeEach(async () => {
    appInstance = createApp({ dbPath: ':memory:' });
    await new Promise((resolve) => {
      server = appInstance.app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  afterEach(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('starts with clean seeded resources and zero savings', async () => {
    const res = await fetch(`${baseUrl}/api/dashboard`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.kpis.totalSavings, 0);
    assert.equal(data.kpis.totalActiveLoss, 0);
    assert.equal(data.resources.length, 8);
    assert.equal(data.settings.autoPilot, false);
  });

  it('detects water leak in Manual mode and allows 1-click manual approval', async () => {
    // Trigger water leak scenario in Manual mode
    const simRes = await fetch(`${baseUrl}/api/simulate/scenario`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scenario: 'water_leak_after_hours' })
    });
    assert.equal(simRes.status, 200);
    const simData = await simRes.json();

    assert.equal(simData.alert.severity, 'critical');
    assert.equal(simData.alert.action_taken, 0);
    assert.equal(simData.alert.estimated_loss, 12);
    assert.equal(simData.dashboard.kpis.totalActiveLoss, 12);
    assert.equal(simData.dashboard.kpis.totalSavings, 0);

    // Approve & execute suggested action manually
    const execRes = await fetch(`${baseUrl}/api/actions/${simData.alert.id}/execute`, {
      method: 'POST'
    });
    assert.equal(execRes.status, 200);
    const execData = await execRes.json();
    assert.equal(execData.alert.action_taken, 1);
    assert.equal(execData.dashboard.kpis.totalSavings, 12);
    assert.equal(execData.dashboard.kpis.totalActiveLoss, 0);
  });

  it('automatically closes waste in Auto-Pilot mode and preserves normal peak hours', async () => {
    // Enable Auto-Pilot
    await fetch(`${baseUrl}/api/settings`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ autoPilot: true })
    });

    // Empty office after hours -> auto-closed ($76.80 saved)
    const powerRes = await fetch(`${baseUrl}/api/simulate/scenario`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scenario: 'empty_office_after_hours' })
    });
    const powerData = await powerRes.json();
    assert.equal(powerData.alert.severity, 'critical');
    assert.equal(powerData.alert.action_taken, 1);
    assert.equal(powerData.alert.saved_amount, 76.8);
    assert.equal(powerData.resource.status, 'closed');

    // Idle PC threshold -> auto-disconnected ($40.50 saved)
    const pcRes = await fetch(`${baseUrl}/api/simulate/scenario`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scenario: 'idle_pc_threshold' })
    });
    const pcData = await pcRes.json();
    assert.equal(pcData.alert.severity, 'critical');
    assert.equal(pcData.alert.action_taken, 1);
    assert.equal(pcData.alert.saved_amount, 40.5);

    // Peak work hours -> must NOT shut down
    const peakRes = await fetch(`${baseUrl}/api/simulate/scenario`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scenario: 'normal_peak_work' })
    });
    const peakData = await peakRes.json();
    assert.equal(peakData.alert.severity, 'normal');
    assert.equal(peakData.resource.status, 'open');
    assert.equal(peakData.dashboard.kpis.totalSavings, 117.3);
  });

  it('accepts external IoT webhook telemetry with API key and rejects invalid keys', async () => {
    const badRes = await fetch(`${baseUrl}/api/v1/telemetry/ingest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': 'wrong-key' },
      body: JSON.stringify({ deviceName: 'Sensor-X', resourceType: 'water', value: 20 })
    });
    assert.equal(badRes.status, 401);

    const okRes = await fetch(`${baseUrl}/api/v1/telemetry/ingest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': 'core-ai-demo-key-2026' },
      body: JSON.stringify({
        deviceName: 'صمام خارجي IoT',
        resourceType: 'water',
        zone: 'السطح',
        value: 18.5,
        simulationTime: 'after_hours'
      })
    });
    assert.equal(okRes.status, 201);
    const data = await okRes.json();
    assert.equal(data.accepted, true);
    assert.equal(data.alert.severity, 'critical');
  });

  it('exports financial report as CSV and JSON and resets cleanly', async () => {
    const csvRes = await fetch(`${baseUrl}/api/reports/export?format=csv`);
    assert.equal(csvRes.status, 200);
    const csvText = await csvRes.text();
    assert.match(csvText, /المورد/);

    const resetRes = await fetch(`${baseUrl}/api/reset`, { method: 'POST' });
    assert.equal(resetRes.status, 200);
    const resetData = await resetRes.json();
    assert.equal(resetData.dashboard.kpis.totalSavings, 0);
  });
});
