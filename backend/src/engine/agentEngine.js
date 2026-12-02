function roundCurrency(num) {
  return Math.round((Number(num) + Number.EPSILON) * 100) / 100;
}

const UNIT_BY_TYPE = {
  water: 'لتر/دقيقة',
  power: 'واط',
  internet: 'Mbps'
};

const ACTION_VERB_BY_TYPE = {
  water: 'إغلاق',
  power: 'فصل',
  internet: 'قطع الإنترنت عن'
};

const SCENARIO_PRESETS = {
  water_leak_after_hours: {
    id: 'water_leak_after_hours',
    label: 'تسريب مياه بعد الدوام',
    simulationTime: 'after_hours',
    resourceId: 'water-kitchen',
    resourceName: 'صمام مياه المطبخ',
    resourceType: 'water',
    zone: 'المطبخ',
    value: 18.5,
    idleMinutes: 0
  },
  empty_office_after_hours: {
    id: 'empty_office_after_hours',
    label: 'مكتب فارغ بعد الدوام',
    simulationTime: 'after_hours',
    resourceId: 'power-admin',
    resourceName: 'قاطع المكاتب الإدارية',
    resourceType: 'power',
    zone: 'المكاتب الإدارية',
    value: 4600,
    idleMinutes: 0
  },
  idle_pc_threshold: {
    id: 'idle_pc_threshold',
    label: 'حاسوب خامل — حالة حدّية',
    simulationTime: 'after_hours',
    resourceId: 'pc-demo-03',
    resourceName: 'PC-DEMO-03',
    resourceType: 'internet',
    zone: 'مورد تجريبي',
    value: 45,
    idleMinutes: 30
  },
  normal_peak_work: {
    id: 'normal_peak_work',
    label: 'ذروة عمل طبيعية',
    simulationTime: 'during_hours',
    resourceId: 'power-admin',
    resourceName: 'قاطع المكاتب الإدارية',
    resourceType: 'power',
    zone: 'المكاتب الإدارية',
    value: 4600,
    idleMinutes: 0
  }
};

function createAgentEngine(dbContext) {
  const { db, getSettings, updateSettings, resetSession } = dbContext;

  function calculateEstimatedLoss(type, value, settings) {
    const v = Number(value) || 0;
    if (v <= 0) return 0;
    if (type === 'water') {
      return roundCurrency(v * Number(settings.waterTariffPerUnit));
    }
    if (type === 'power') {
      return roundCurrency(v * Number(settings.powerTariffPerUnit));
    }
    if (type === 'internet') {
      return roundCurrency(v * Number(settings.internetTariffPerUnit));
    }
    return 0;
  }

  function evaluateReading({ resource, value, idleMinutes, simulationTime, settings }) {
    const type = resource.type;
    const normal = Number(resource.normal_rate);
    const val = Number(value);
    const idle = Number(idleMinutes) || 0;

    let severity = 'normal';
    let reason = '';

    if (type === 'water') {
      if (simulationTime === 'after_hours' && val >= normal * Number(settings.waterWasteMultiplier)) {
        severity = 'critical';
        reason = `قراءة ${val} ${resource.unit} بعد الدوام تتجاوز الحد الآمن (${normal} ${resource.unit}).`;
      } else if (val >= normal * 2.5) {
        severity = 'critical';
        reason = `تدفق حرج مرتفع (${val} ${resource.unit}) يشير إلى تسريب محتمل.`;
      } else if (val > normal * 1.25) {
        severity = 'warning';
        reason = `ارتفاع ملحوظ عن المعدل الطبيعي (${normal} ${resource.unit}).`;
      } else {
        severity = 'normal';
        reason = `استهلاك طبيعي ضمن النطاق الآمن (${normal} ${resource.unit}).`;
      }
    } else if (type === 'power') {
      if (simulationTime === 'during_hours') {
        if (val <= Number(settings.peakPowerAllowanceW)) {
          severity = 'normal';
          reason = `ذروة عمل طبيعية أثناء الدوام الرسمي (${val} واط) — يُحافظ على التشغيل دون إغلاق.`;
        } else {
          severity = 'warning';
          reason = `حمل كهربائي مرتفع أثناء الدوام (${val} واط) يتطلب المراقبة.`;
        }
      } else {
        // after_hours or near_end
        if (val >= normal * Number(settings.powerWasteMultiplier)) {
          severity = 'critical';
          reason = `قراءة ${val} واط ${simulationTime === 'after_hours' ? 'بعد الدوام' : 'قرب نهاية الدوام'} تستوفي قاعدة الهدر.`;
        } else if (val > normal) {
          severity = 'warning';
          reason = `حمل أعلى من المعدل المعتاد (${normal} واط) في وقت غير ذروي.`;
        } else {
          severity = 'normal';
          reason = `حمل كهربائي مستقر ضمن الحد الطبيعي.`;
        }
      }
    } else if (type === 'internet') {
      const idleThresh = Number(settings.internetIdleThresholdMin);
      const bwThresh = Number(settings.internetBandwidthThresholdMbps);
      if (idle >= idleThresh && val >= bwThresh) {
        severity = 'critical';
        reason = `خمول ${idle} دقيقة مع سحب ${val} Mbps يستوفي قاعدة الهدر الحرج.`;
      } else if ((idle >= 15 && val >= 20) || val >= bwThresh) {
        severity = 'warning';
        reason = `سحب مرتفع (${val} Mbps) مع خمول ${idle} دقيقة قيد المراقبة.`;
      } else {
        severity = 'normal';
        reason = `استخدام شبكة طبيعي ومتوافق مع نشاط الجهاز.`;
      }
    }

    const estimatedLoss = severity === 'critical'
      ? calculateEstimatedLoss(type, val, settings)
      : 0;

    return {
      severity,
      reason,
      estimatedLoss
    };
  }

  function findOrCreateResource({ resourceId, resourceName, resourceType, zone }) {
    let resource = null;
    if (resourceId) {
      resource = db.prepare('SELECT * FROM resources WHERE id = ?').get(resourceId);
    }
    if (!resource && resourceName) {
      resource = db.prepare('SELECT * FROM resources WHERE name = ? AND type = ?').get(resourceName.trim(), resourceType);
    }
    if (resource) {
      if (zone && resource.zone !== zone) {
        db.prepare('UPDATE resources SET zone = ?, updated_at = ? WHERE id = ?')
          .run(zone, new Date().toISOString(), resource.id);
        resource = db.prepare('SELECT * FROM resources WHERE id = ?').get(resource.id);
      }
      return resource;
    }

    const cleanName = (resourceName || 'مورد مخصص').trim();
    const id = resourceId || `${resourceType}-custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const defaultNormal = resourceType === 'water' ? 4 : resourceType === 'power' ? 2000 : 10;
    const unit = UNIT_BY_TYPE[resourceType] || 'وحدة';
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO resources (id, name, type, zone, unit, normal_rate, current_value, status, usage_status, idle_minutes, is_custom, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, 0, 'open', 'نشط', 0, 1, ?)
    `).run(id, cleanName, resourceType, zone || 'منطقة مخصصة', unit, defaultNormal, now);

    return db.prepare('SELECT * FROM resources WHERE id = ?').get(id);
  }

  function processReading({
    resourceId,
    resourceName,
    resourceType,
    zone,
    value,
    idleMinutes = 0,
    simulationTimeOverride = null,
    source = 'simulator'
  }) {
    const settings = getSettings();
    const simTime = simulationTimeOverride || settings.simulationTime;
    if (simulationTimeOverride && simulationTimeOverride !== settings.simulationTime) {
      updateSettings({ simulationTime: simulationTimeOverride });
    }

    const numericValue = Number(value);
    if (!Number.isFinite(numericValue) || numericValue <= 0) {
      throw new Error('يجب أن تكون قيمة القراءة رقماً أكبر من صفر.');
    }
    if (!['water', 'power', 'internet'].includes(resourceType)) {
      throw new Error('نوع المورد غير صالح.');
    }

    const resource = findOrCreateResource({ resourceId, resourceName, resourceType, zone });
    const now = new Date().toISOString();
    const evaluation = evaluateReading({
      resource,
      value: numericValue,
      idleMinutes,
      simulationTime: simTime,
      settings
    });

    // Record raw telemetry history
    db.prepare(`
      INSERT INTO readings_history (resource_id, resource_name, resource_type, value, unit, idle_minutes, simulation_time, source, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(resource.id, resource.name, resource.type, numericValue, resource.unit, Number(idleMinutes) || 0, simTime, source, now);

    // Mark previous unresolved non-replaced critical/warning alerts for this same resource as replaced
    db.prepare(`
      UPDATE alerts
      SET is_replaced = 1
      WHERE resource_id = ? AND is_replaced = 0 AND action_taken = 0 AND severity IN ('critical', 'warning')
    `).run(resource.id);

    const verb = ACTION_VERB_BY_TYPE[resource.type];
    let actionTaken = 0;
    let actionLabel = 'مراقبة المورد — لا يتطلب إيقافاً';
    let resolutionMethod = null;
    let savedAmount = 0;
    let financialSummary = evaluation.reason;
    let newResourceStatus = 'open';
    let newResourceValue = numericValue;
    let newUsageStatus = Number(idleMinutes) >= Number(settings.internetIdleThresholdMin) ? 'خامل' : 'نشط';

    if (evaluation.severity === 'critical') {
      if (settings.autoPilot) {
        actionTaken = 1;
        actionLabel = `تم إيقاف المورد: ${resource.name} — الوكيل التلقائي (${source === 'iot_webhook' ? 'API' : 'محاكاة'})`;
        resolutionMethod = 'auto_pilot';
        savedAmount = evaluation.estimatedLoss;
        newResourceStatus = 'closed';
        newResourceValue = 0;
        newUsageStatus = 'نشط';
        financialSummary = `أُوقفت حالة الهدر في المحاكاة. التوفير التقديري لهذه الحالة $${savedAmount.toFixed(2)}؛ لا يمثل توفيراً فعلياً.`;
      } else {
        actionTaken = 0;
        actionLabel = `إجراء مقترح — القرار يدوي: ${verb} ${resource.name}`;
        financialSummary = `${evaluation.reason} خسارة تقديرية قدرها $${evaluation.estimatedLoss.toFixed(2)} لهذه الحالة، وليست فاتورة فعلية.`;
      }
    } else if (evaluation.severity === 'warning') {
      actionLabel = `تنبيه وقائي: مراقبة ${resource.name} عن كثب`;
    } else {
      if (resource.type === 'power' && simTime === 'during_hours') {
        actionLabel = `استمرار التشغيل — ذروة عمل طبيعية (${resource.name})`;
      }
    }

    // Update resource live state
    db.prepare(`
      UPDATE resources
      SET current_value = ?, status = ?, usage_status = ?, idle_minutes = ?, updated_at = ?
      WHERE id = ?
    `).run(
      newResourceValue,
      newResourceStatus,
      newUsageStatus,
      actionTaken ? 0 : (Number(idleMinutes) || 0),
      now,
      resource.id
    );

    const alertInsert = db.prepare(`
      INSERT INTO alerts (
        resource_id, resource_name, resource_type, severity, reading_value, unit,
        idle_minutes, simulation_time, estimated_loss, saved_amount, action_taken,
        action_label, resolution_method, summary, is_replaced, acknowledged, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
    `).run(
      resource.id,
      resource.name,
      resource.type,
      evaluation.severity,
      numericValue,
      resource.unit,
      Number(idleMinutes) || 0,
      simTime,
      evaluation.estimatedLoss,
      savedAmount,
      actionTaken,
      actionLabel,
      resolutionMethod,
      financialSummary,
      evaluation.severity === 'normal' ? 1 : 0,
      now
    );

    const alertId = Number(alertInsert.lastInsertRowid);

    // Update Agent State card
    db.prepare(`
      INSERT OR REPLACE INTO agent_state (id, status, action_text, estimated_loss, financial_summary, last_alert_id, updated_at)
      VALUES (1, ?, ?, ?, ?, ?, ?)
    `).run(
      evaluation.severity,
      actionLabel,
      evaluation.estimatedLoss,
      financialSummary,
      alertId,
      now
    );

    return {
      alert: db.prepare('SELECT * FROM alerts WHERE id = ?').get(alertId),
      resource: db.prepare('SELECT * FROM resources WHERE id = ?').get(resource.id),
      dashboard: getDashboardState()
    };
  }

  function runScenario(scenarioKey) {
    const preset = SCENARIO_PRESETS[scenarioKey];
    if (!preset) {
      throw new Error('السيناريو المطلوب غير موجود.');
    }
    return processReading({
      resourceId: preset.resourceId,
      resourceName: preset.resourceName,
      resourceType: preset.resourceType,
      zone: preset.zone,
      value: preset.value,
      idleMinutes: preset.idleMinutes,
      simulationTimeOverride: preset.simulationTime,
      source: 'scenario'
    });
  }

  function executeManualAlertAction(alertId) {
    const alert = db.prepare('SELECT * FROM alerts WHERE id = ?').get(Number(alertId));
    if (!alert) {
      throw new Error('التنبيه غير موجود.');
    }
    if (alert.action_taken === 1) {
      return { alert, dashboard: getDashboardState() };
    }

    const now = new Date().toISOString();
    const saved = Number(alert.estimated_loss) || 0;
    const actionLabel = `تم إيقاف المورد: ${alert.resource_name} — قرار يدوي معتمد`;
    const summary = `تم تنفيذ الإجراء يدوياً وإيقاف الهدر. التوفير التقديري المسجل $${saved.toFixed(2)}.`;

    db.prepare(`
      UPDATE alerts
      SET action_taken = 1,
          saved_amount = ?,
          action_label = ?,
          resolution_method = 'manual_approved',
          summary = ?,
          acknowledged = 1,
          is_replaced = 0
      WHERE id = ?
    `).run(saved, actionLabel, summary, alert.id);

    db.prepare(`
      UPDATE resources
      SET status = 'closed', current_value = 0, usage_status = 'نشط', idle_minutes = 0, updated_at = ?
      WHERE id = ?
    `).run(now, alert.resource_id);

    db.prepare(`
      INSERT OR REPLACE INTO agent_state (id, status, action_text, estimated_loss, financial_summary, last_alert_id, updated_at)
      VALUES (1, 'critical', ?, ?, ?, ?, ?)
    `).run(actionLabel, saved, summary, alert.id, now);

    return {
      alert: db.prepare('SELECT * FROM alerts WHERE id = ?').get(alert.id),
      dashboard: getDashboardState()
    };
  }

  function toggleResource(resourceId) {
    const resource = db.prepare('SELECT * FROM resources WHERE id = ?').get(resourceId);
    if (!resource) {
      throw new Error('المورد غير موجود.');
    }
    const now = new Date().toISOString();
    const nextStatus = resource.status === 'open' ? 'closed' : 'open';
    const nextValue = nextStatus === 'closed' ? 0 : roundCurrency(resource.normal_rate * 0.85);

    db.prepare(`
      UPDATE resources
      SET status = ?, current_value = ?, usage_status = 'نشط', idle_minutes = 0, updated_at = ?
      WHERE id = ?
    `).run(nextStatus, nextValue, now, resourceId);

    // If manually closed while there's an active unresolved alert on this resource, resolve it as manual toggle
    if (nextStatus === 'closed') {
      const activeAlert = db.prepare(`
        SELECT * FROM alerts
        WHERE resource_id = ? AND is_replaced = 0 AND action_taken = 0 AND severity = 'critical'
        ORDER BY id DESC LIMIT 1
      `).get(resourceId);

      if (activeAlert) {
        db.prepare(`
          UPDATE alerts
          SET action_taken = 1,
              saved_amount = estimated_loss,
              action_label = ?,
              resolution_method = 'manual_toggle',
              acknowledged = 1
          WHERE id = ?
        `).run(`تم إغلاق ${resource.name} يدوياً من لوحة التحكم`, activeAlert.id);
      }
    }

    return {
      resource: db.prepare('SELECT * FROM resources WHERE id = ?').get(resourceId),
      dashboard: getDashboardState()
    };
  }

  function acknowledgeAlert(alertId) {
    const alert = db.prepare('SELECT * FROM alerts WHERE id = ?').get(Number(alertId));
    if (!alert) {
      throw new Error('التنبيه غير موجود.');
    }
    db.prepare('UPDATE alerts SET acknowledged = 1 WHERE id = ?').run(alert.id);
    return {
      alert: db.prepare('SELECT * FROM alerts WHERE id = ?').get(alert.id),
      dashboard: getDashboardState()
    };
  }

  function getFinancialBreakdown() {
    const types = ['water', 'power', 'internet'];
    const labels = {
      water: 'المياه',
      power: 'الكهرباء',
      internet: 'الإنترنت'
    };

    const rows = types.map((type) => {
      const savedRow = db.prepare(`
        SELECT COALESCE(SUM(saved_amount), 0) as total
        FROM alerts
        WHERE resource_type = ? AND action_taken = 1 AND severity = 'critical'
      `).get(type);

      const activeRow = db.prepare(`
        SELECT COALESCE(SUM(estimated_loss), 0) as total
        FROM alerts
        WHERE resource_type = ? AND action_taken = 0 AND is_replaced = 0 AND severity = 'critical'
      `).get(type);

      const stoppedLoss = roundCurrency(savedRow.total);
      const activeLoss = roundCurrency(activeRow.total);

      return {
        type,
        label: labels[type],
        stoppedLoss,
        activeLoss,
        savings: stoppedLoss
      };
    });

    const totalStopped = roundCurrency(rows.reduce((s, r) => s + r.stoppedLoss, 0));
    const totalActive = roundCurrency(rows.reduce((s, r) => s + r.activeLoss, 0));

    return {
      rows,
      totals: {
        stoppedLoss: totalStopped,
        activeLoss: totalActive,
        savings: totalStopped
      }
    };
  }

  function getFinancialReport() {
    const breakdown = getFinancialBreakdown();
    const documentedActions = db.prepare(`
      SELECT id, resource_name, resource_type, action_label, saved_amount, resolution_method, created_at
      FROM alerts
      WHERE action_taken = 1 AND saved_amount > 0
      ORDER BY id DESC
      LIMIT 50
    `).all();

    const snapshots = db.prepare(`
      SELECT id, title, total_saved, total_active_loss, created_at
      FROM report_snapshots
      ORDER BY id DESC
      LIMIT 15
    `).all();

    return {
      generatedAt: new Date().toISOString(),
      facilityName: getSettings().facilityName,
      breakdown,
      documentedActions,
      snapshots
    };
  }

  function saveReportSnapshot(customTitle) {
    const report = getFinancialReport();
    const title = customTitle || `تقرير مالي ذكي — ${new Date().toLocaleDateString('ar-SA')}`;
    const now = new Date().toISOString();

    const res = db.prepare(`
      INSERT INTO report_snapshots (title, total_saved, total_active_loss, breakdown_json, actions_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      title,
      report.breakdown.totals.savings,
      report.breakdown.totals.activeLoss,
      JSON.stringify(report.breakdown),
      JSON.stringify(report.documentedActions),
      now
    );

    return {
      snapshotId: Number(res.lastInsertRowid),
      report: getFinancialReport()
    };
  }

  function getDashboardState() {
    const settings = getSettings();
    const resources = db.prepare('SELECT * FROM resources ORDER BY is_custom ASC, id ASC').all();
    const alerts = db.prepare('SELECT * FROM alerts ORDER BY id DESC LIMIT 100').all();
    const agent = db.prepare('SELECT * FROM agent_state WHERE id = 1').get();
    const financial = getFinancialBreakdown();
    const readings = db.prepare('SELECT * FROM readings_history ORDER BY id DESC LIMIT 30').all();

    const waterResources = resources.filter((r) => r.type === 'water');
    const powerResources = resources.filter((r) => r.type === 'power');
    const internetResources = resources.filter((r) => r.type === 'internet');

    const activeWasteCount = db.prepare(`
      SELECT COUNT(*) as cnt
      FROM alerts
      WHERE severity = 'critical' AND action_taken = 0 AND is_replaced = 0
    `).get().cnt;

    const waterOpen = waterResources.filter((r) => r.status === 'open').length;
    const waterClosed = waterResources.filter((r) => r.status === 'closed').length;
    const powerOpen = powerResources.filter((r) => r.status === 'open').length;
    const powerClosed = powerResources.filter((r) => r.status === 'closed').length;
    const internetIdleConnected = internetResources.filter((r) => r.status === 'open' && r.usage_status === 'خامل').length;
    const internetDisconnected = internetResources.filter((r) => r.status === 'closed').length;

    const waterCurrentTotal = roundCurrency(waterResources.reduce((s, r) => s + Number(r.current_value), 0));
    const powerCurrentTotal = Math.round(powerResources.reduce((s, r) => s + Number(r.current_value), 0));
    const internetCurrentTotal = roundCurrency(internetResources.reduce((s, r) => s + Number(r.current_value), 0));

    const hasWaterWaste = alerts.some((a) => a.resource_type === 'water' && a.severity === 'critical' && !a.action_taken && !a.is_replaced);
    const hasPowerWaste = alerts.some((a) => a.resource_type === 'power' && a.severity === 'critical' && !a.action_taken && !a.is_replaced);

    return {
      settings,
      activeWasteCount,
      agentDecision: {
        status: agent.status,
        actionText: agent.action_text,
        estimatedLoss: roundCurrency(agent.estimated_loss),
        financialSummary: agent.financial_summary,
        lastAlertId: agent.last_alert_id,
        updatedAt: agent.updated_at
      },
      kpis: {
        totalSavings: financial.totals.savings,
        totalActiveLoss: financial.totals.activeLoss,
        water: {
          totalFlow: waterCurrentTotal,
          openCount: waterOpen,
          closedCount: waterClosed,
          totalCount: waterResources.length,
          savings: financial.rows.find((r) => r.type === 'water')?.savings || 0,
          summaryLabel: hasWaterWaste
            ? 'هدر مكتشف'
            : waterClosed > 0
              ? `${waterOpen} مفتوح · ${waterClosed} مغلق`
              : 'جميع الصمامات آمنة'
        },
        power: {
          totalLoad: powerCurrentTotal,
          openCount: powerOpen,
          closedCount: powerClosed,
          totalCount: powerResources.length,
          savings: financial.rows.find((r) => r.type === 'power')?.savings || 0,
          summaryLabel: hasPowerWaste
            ? 'هدر مكتشف'
            : powerClosed > 0
              ? `${powerOpen} مفتوح · ${powerClosed} مغلق`
              : 'جميع القواطع آمنة'
        },
        internet: {
          totalMbps: internetCurrentTotal,
          idleConnectedCount: internetIdleConnected,
          disconnectedCount: internetDisconnected,
          totalCount: internetResources.length,
          savings: financial.rows.find((r) => r.type === 'internet')?.savings || 0,
          summaryLabel: internetIdleConnected > 0
            ? `${internetIdleConnected} جهاز خامل متصل`
            : `${internetResources.length} أجهزة · سليمة`,
          cardSubLabel: internetIdleConnected > 0
            ? 'حاسوب خامل متصل'
            : 'لا توجد أجهزة خاملة متصلة'
        }
      },
      financialChart: financial.rows.map((r) => ({
        name: r.label,
        type: r.type,
        activeLoss: r.activeLoss,
        savings: r.savings
      })),
      resources,
      alerts,
      readingsHistory: readings
    };
  }

  return {
    SCENARIO_PRESETS,
    calculateEstimatedLoss,
    processReading,
    runScenario,
    executeManualAlertAction,
    toggleResource,
    acknowledgeAlert,
    getDashboardState,
    getFinancialReport,
    saveReportSnapshot,
    resetSession
  };
}

module.exports = {
  createAgentEngine,
  SCENARIO_PRESETS,
  roundCurrency
};
