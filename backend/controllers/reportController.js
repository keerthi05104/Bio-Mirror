const { getDb } = require('../database/db');
const { normalizeStress } = require('../services/wellnessService');

function stressToNumeric(level) {
  const s = normalizeStress(level);
  if (s === 'Low') return 1;
  if (s === 'Moderate') return 2;
  return 3;
}

function computeAverages(records) {
  if (!records.length) {
    return {
      count: 0,
      avgSleep: 0,
      avgSteps: 0,
      avgWater: 0,
      avgExercise: 0,
      avgScreen: 0,
      avgStressScore: 0,
      activeExerciseDays: 0,
    };
  }

  const sums = records.reduce(
    (acc, r) => {
      acc.sleep += Number(r.sleep_hours || 0);
      acc.steps += Number(r.daily_steps || 0);
      acc.water += Number(r.water_intake || 0);
      acc.exercise += Number(r.exercise_minutes || 0);
      acc.screen += Number(r.screen_time || 0);
      acc.stress += stressToNumeric(r.stress_level);
      if (Number(r.exercise_minutes || 0) >= 15) acc.activeDays += 1;
      return acc;
    },
    { sleep: 0, steps: 0, water: 0, exercise: 0, screen: 0, stress: 0, activeDays: 0 }
  );

  const n = records.length;
  return {
    count: n,
    avgSleep: Number((sums.sleep / n).toFixed(1)),
    avgSteps: Math.round(sums.steps / n),
    avgWater: Number((sums.water / n).toFixed(2)),
    avgExercise: Math.round(sums.exercise / n),
    avgScreen: Number((sums.screen / n).toFixed(1)),
    avgStressScore: Number((sums.stress / n).toFixed(2)),
    activeExerciseDays: sums.activeDays,
  };
}

function deltaPercent(current, previous) {
  if (!previous) return current > 0 ? 100 : 0;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

function buildReportInsights(currentAvg, prevAvg) {
  if (currentAvg.count === 0) {
    return {
      improvements: ['Log daily lifestyle records to unlock your personalized trend insights.'],
      attentionAreas: ['No activity entries found in the current reporting window yet.'],
    };
  }

  const improvements = [];
  const attentionAreas = [];

  if (prevAvg.count > 0) {
    if (currentAvg.avgSleep > prevAvg.avgSleep) {
      improvements.push(`Average sleep improved from ${prevAvg.avgSleep}h to ${currentAvg.avgSleep}h.`);
    } else if (currentAvg.avgSleep < prevAvg.avgSleep && currentAvg.avgSleep < 7) {
      attentionAreas.push(`Sleep dipped from ${prevAvg.avgSleep}h to ${currentAvg.avgSleep}h—aiming closer to 7–8h helps recovery.`);
    }

    if (currentAvg.avgSteps > prevAvg.avgSteps) {
      improvements.push(`Daily step average rose from ${prevAvg.avgSteps.toLocaleString()} to ${currentAvg.avgSteps.toLocaleString()} steps.`);
    } else if (currentAvg.avgSteps < 6000) {
      attentionAreas.push(`Daily movement averaged ${currentAvg.avgSteps.toLocaleString()} steps; short walking breaks can lift energy.`);
    }

    if (currentAvg.avgWater > prevAvg.avgWater) {
      improvements.push(`Hydration increased from ${prevAvg.avgWater}L to ${currentAvg.avgWater}L per day.`);
    } else if (currentAvg.avgWater < 1.8) {
      attentionAreas.push(`Water intake averaged ${currentAvg.avgWater}L; targeting ~2L+ supports digestion and focus.`);
    }

    if (currentAvg.avgStressScore < prevAvg.avgStressScore) {
      improvements.push('Overall perceived stress decreased compared to the previous period.');
    } else if (currentAvg.avgStressScore >= 2.3) {
      attentionAreas.push('Stress remained elevated—prioritize screen breaks, movement, and rest.');
    }
  } else {
    if (currentAvg.avgSleep >= 7) improvements.push(`Strong average sleep of ${currentAvg.avgSleep} hours.`);
    else attentionAreas.push(`Average sleep (${currentAvg.avgSleep}h) is below the 7–9h guideline.`);

    if (currentAvg.avgSteps >= 7000) improvements.push(`Active daily average of ${currentAvg.avgSteps.toLocaleString()} steps.`);
    else attentionAreas.push(`Daily steps averaged ${currentAvg.avgSteps.toLocaleString()}—try adding a 15-minute walk.`);

    if (currentAvg.avgWater >= 2) improvements.push(`Healthy hydration average of ${currentAvg.avgWater}L.`);
    else attentionAreas.push(`Water intake averaged ${currentAvg.avgWater}L—keep water within easy reach.`);
  }

  if (improvements.length === 0) {
    improvements.push('Consistent tracking gives your Digital Twin clearer insight into daily habits.');
  }
  if (attentionAreas.length === 0) {
    attentionAreas.push('No major lifestyle gaps detected—keep maintaining steady daily routines.');
  }

  return { improvements, attentionAreas };
}

exports.getWeeklyReport = (req, res, next) => {
  try {
    const db = getDb();

    const currentWeekRecords = db
      .prepare(
        `SELECT * FROM lifestyle_records
         WHERE user_id = ? AND datetime(recorded_at) >= datetime('now', '-6 days', 'start of day')
         ORDER BY recorded_at ASC`
      )
      .all(req.user.id);

    const previousWeekRecords = db
      .prepare(
        `SELECT * FROM lifestyle_records
         WHERE user_id = ?
           AND datetime(recorded_at) >= datetime('now', '-13 days', 'start of day')
           AND datetime(recorded_at) < datetime('now', '-6 days', 'start of day')
         ORDER BY recorded_at ASC`
      )
      .all(req.user.id);

    const currentAvg = computeAverages(currentWeekRecords);
    const previousAvg = computeAverages(previousWeekRecords);

    const comparison = {
      sleepDeltaPct: deltaPercent(currentAvg.avgSleep, previousAvg.avgSleep),
      stepsDeltaPct: deltaPercent(currentAvg.avgSteps, previousAvg.avgSteps),
      waterDeltaPct: deltaPercent(currentAvg.avgWater, previousAvg.avgWater),
      exerciseDeltaPct: deltaPercent(currentAvg.avgExercise, previousAvg.avgExercise),
      screenDeltaPct: deltaPercent(currentAvg.avgScreen, previousAvg.avgScreen),
      stressDeltaPct: deltaPercent(currentAvg.avgStressScore, previousAvg.avgStressScore),
    };

    const insights = buildReportInsights(currentAvg, previousAvg);

    return res.status(200).json({
      success: true,
      period: 'weekly',
      records: currentWeekRecords,
      previousRecords: previousWeekRecords,
      currentSummary: currentAvg,
      previousSummary: previousAvg,
      comparison,
      ...insights,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMonthlyReport = (req, res, next) => {
  try {
    const db = getDb();

    const currentMonthRecords = db
      .prepare(
        `SELECT * FROM lifestyle_records
         WHERE user_id = ? AND datetime(recorded_at) >= datetime('now', '-29 days', 'start of day')
         ORDER BY recorded_at ASC`
      )
      .all(req.user.id);

    const previousMonthRecords = db
      .prepare(
        `SELECT * FROM lifestyle_records
         WHERE user_id = ?
           AND datetime(recorded_at) >= datetime('now', '-59 days', 'start of day')
           AND datetime(recorded_at) < datetime('now', '-29 days', 'start of day')
         ORDER BY recorded_at ASC`
      )
      .all(req.user.id);

    const currentAvg = computeAverages(currentMonthRecords);
    const previousAvg = computeAverages(previousMonthRecords);

    const stressDistribution = currentMonthRecords.reduce(
      (acc, r) => {
        const s = normalizeStress(r.stress_level);
        acc[s] = (acc[s] || 0) + 1;
        return acc;
      },
      { Low: 0, Moderate: 0, High: 0 }
    );

    const comparison = {
      sleepDeltaPct: deltaPercent(currentAvg.avgSleep, previousAvg.avgSleep),
      stepsDeltaPct: deltaPercent(currentAvg.avgSteps, previousAvg.avgSteps),
      waterDeltaPct: deltaPercent(currentAvg.avgWater, previousAvg.avgWater),
      exerciseDeltaPct: deltaPercent(currentAvg.avgExercise, previousAvg.avgExercise),
      screenDeltaPct: deltaPercent(currentAvg.avgScreen, previousAvg.avgScreen),
      stressDeltaPct: deltaPercent(currentAvg.avgStressScore, previousAvg.avgStressScore),
    };

    const insights = buildReportInsights(currentAvg, previousAvg);

    return res.status(200).json({
      success: true,
      period: 'monthly',
      records: currentMonthRecords,
      currentSummary: currentAvg,
      previousSummary: previousAvg,
      stressDistribution,
      comparison,
      ...insights,
    });
  } catch (err) {
    next(err);
  }
};
