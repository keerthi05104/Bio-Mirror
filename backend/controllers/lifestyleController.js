const { getDb } = require('../database/db');
const { validateLifestylePayload } = require('../utils/validation');
const {
  calculateLifestyleScore,
  evaluateBodySystemConnections,
  generateDashboardNotifications,
} = require('../services/wellnessService');

exports.createRecord = (req, res, next) => {
  try {
    const validated = validateLifestylePayload(req.body || {});
    if (validated.error) {
      return res.status(400).json({ success: false, message: validated.error });
    }

    const d = validated.data;
    const db = getDb();

    const result = d.recorded_at
      ? db
          .prepare(`
            INSERT INTO lifestyle_records (
              user_id, sleep_hours, daily_steps, water_intake, exercise_minutes,
              screen_time, stress_level, food_habits, physical_activity_level, notes, recorded_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `)
          .run(
            req.user.id,
            d.sleep_hours,
            d.daily_steps,
            d.water_intake,
            d.exercise_minutes,
            d.screen_time,
            d.stress_level,
            d.food_habits,
            d.physical_activity_level,
            d.notes,
            d.recorded_at
          )
      : db
          .prepare(`
            INSERT INTO lifestyle_records (
              user_id, sleep_hours, daily_steps, water_intake, exercise_minutes,
              screen_time, stress_level, food_habits, physical_activity_level, notes
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `)
          .run(
            req.user.id,
            d.sleep_hours,
            d.daily_steps,
            d.water_intake,
            d.exercise_minutes,
            d.screen_time,
            d.stress_level,
            d.food_habits,
            d.physical_activity_level,
            d.notes
          );

    const record = db
      .prepare('SELECT * FROM lifestyle_records WHERE id = ?')
      .get(result.lastInsertRowid);

    return res.status(201).json({
      success: true,
      message: 'Lifestyle activity logged successfully.',
      record,
      lifestyleScore: calculateLifestyleScore(record),
    });
  } catch (err) {
    next(err);
  }
};

exports.getRecords = (req, res, next) => {
  try {
    const db = getDb();
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
    const records = db
      .prepare('SELECT * FROM lifestyle_records WHERE user_id = ? ORDER BY recorded_at DESC, id DESC LIMIT ?')
      .all(req.user.id, limit);

    return res.status(200).json({
      success: true,
      records,
    });
  } catch (err) {
    next(err);
  }
};

exports.getTodaySummary = (req, res, next) => {
  try {
    const db = getDb();

    // Check today's record first, otherwise fall back to the most recent logged record
    const todayRecord = db
      .prepare(
        `SELECT * FROM lifestyle_records
         WHERE user_id = ? AND date(recorded_at) = date('now')
         ORDER BY recorded_at DESC, id DESC LIMIT 1`
      )
      .get(req.user.id);

    const latestRecord =
      todayRecord ||
      db
        .prepare('SELECT * FROM lifestyle_records WHERE user_id = ? ORDER BY recorded_at DESC, id DESC LIMIT 1')
        .get(req.user.id) ||
      null;

    const recentRecords = db
      .prepare(
        'SELECT * FROM lifestyle_records WHERE user_id = ? ORDER BY recorded_at DESC, id DESC LIMIT 7'
      )
      .all(req.user.id)
      .reverse();

    const latestAiRow = db
      .prepare('SELECT * FROM ai_analysis WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 1')
      .get(req.user.id);

    let latestInsight = null;
    if (latestAiRow) {
      try {
        latestInsight = {
          id: latestAiRow.id,
          source: latestAiRow.source,
          created_at: latestAiRow.created_at,
          ...JSON.parse(latestAiRow.analysis_result),
        };
      } catch {
        latestInsight = null;
      }
    }

    return res.status(200).json({
      success: true,
      hasTodayRecord: Boolean(todayRecord),
      record: latestRecord,
      recentRecords,
      lifestyleScore: calculateLifestyleScore(latestRecord),
      systemConnections: evaluateBodySystemConnections(latestRecord),
      notifications: generateDashboardNotifications(latestRecord),
      latestInsight,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateRecord = (req, res, next) => {
  try {
    const recordId = Number(req.params.id);
    if (!recordId) {
      return res.status(400).json({ success: false, message: 'Invalid record ID.' });
    }

    const db = getDb();
    const existing = db
      .prepare('SELECT * FROM lifestyle_records WHERE id = ? AND user_id = ?')
      .get(recordId, req.user.id);

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Lifestyle record not found.' });
    }

    const validated = validateLifestylePayload({ ...existing, ...(req.body || {}) });
    if (validated.error) {
      return res.status(400).json({ success: false, message: validated.error });
    }

    const d = validated.data;
    db.prepare(`
      UPDATE lifestyle_records
      SET sleep_hours = ?,
          daily_steps = ?,
          water_intake = ?,
          exercise_minutes = ?,
          screen_time = ?,
          stress_level = ?,
          food_habits = ?,
          physical_activity_level = ?,
          notes = ?,
          recorded_at = COALESCE(?, recorded_at)
      WHERE id = ? AND user_id = ?
    `).run(
      d.sleep_hours,
      d.daily_steps,
      d.water_intake,
      d.exercise_minutes,
      d.screen_time,
      d.stress_level,
      d.food_habits,
      d.physical_activity_level,
      d.notes,
      d.recorded_at,
      recordId,
      req.user.id
    );

    const updated = db.prepare('SELECT * FROM lifestyle_records WHERE id = ?').get(recordId);

    return res.status(200).json({
      success: true,
      message: 'Lifestyle record updated.',
      record: updated,
      lifestyleScore: calculateLifestyleScore(updated),
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteRecord = (req, res, next) => {
  try {
    const recordId = Number(req.params.id);
    if (!recordId) {
      return res.status(400).json({ success: false, message: 'Invalid record ID.' });
    }

    const db = getDb();
    const result = db
      .prepare('DELETE FROM lifestyle_records WHERE id = ? AND user_id = ?')
      .run(recordId, req.user.id);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, message: 'Lifestyle record not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Lifestyle record deleted.',
    });
  } catch (err) {
    next(err);
  }
};
