const { getDb } = require('../database/db');
const { validateLifestylePayload } = require('../utils/validation');
const { analyzeLifestyle, chatWithAssistant } = require('../services/aiService');

exports.analyze = async (req, res, next) => {
  try {
    const validated = validateLifestylePayload(req.body || {});
    if (validated.error) {
      return res.status(400).json({ success: false, message: validated.error });
    }

    const input = validated.data;
    const { result, source } = await analyzeLifestyle(input, req.user);

    const db = getDb();
    const insertRes = db
      .prepare(`
        INSERT INTO ai_analysis (user_id, input_snapshot, analysis_result, source)
        VALUES (?, ?, ?, ?)
      `)
      .run(req.user.id, JSON.stringify(input), JSON.stringify(result), source);

    return res.status(200).json({
      success: true,
      id: insertRes.lastInsertRowid,
      source,
      input,
      analysis: result,
    });
  } catch (err) {
    next(err);
  }
};

exports.getAnalyses = (req, res, next) => {
  try {
    const db = getDb();
    const rows = db
      .prepare('SELECT * FROM ai_analysis WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 15')
      .all(req.user.id);

    const analyses = rows.map((row) => ({
      id: row.id,
      source: row.source,
      created_at: row.created_at,
      input: row.input_snapshot ? JSON.parse(row.input_snapshot) : null,
      analysis: JSON.parse(row.analysis_result),
    }));

    return res.status(200).json({
      success: true,
      analyses,
    });
  } catch (err) {
    next(err);
  }
};

exports.chat = async (req, res, next) => {
  try {
    const message = String(req.body?.message || '').trim();
    if (!message || message.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a question for BODYVERSE AI Assistant.',
      });
    }

    const db = getDb();
    const latestRecord = db
      .prepare('SELECT * FROM lifestyle_records WHERE user_id = ? ORDER BY recorded_at DESC, id DESC LIMIT 1')
      .get(req.user.id);

    const recentHistory = db
      .prepare('SELECT message, response FROM chat_history WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 4')
      .all(req.user.id)
      .reverse();

    const { response, source } = await chatWithAssistant(message, latestRecord, recentHistory);

    const insertRes = db
      .prepare(`
        INSERT INTO chat_history (user_id, message, response, source)
        VALUES (?, ?, ?, ?)
      `)
      .run(req.user.id, message, response, source);

    return res.status(200).json({
      success: true,
      entry: {
        id: insertRes.lastInsertRowid,
        message,
        response,
        source,
        created_at: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getChatHistory = (req, res, next) => {
  try {
    const db = getDb();
    const history = db
      .prepare('SELECT id, message, response, source, created_at FROM chat_history WHERE user_id = ? ORDER BY id ASC LIMIT 50')
      .all(req.user.id);

    return res.status(200).json({
      success: true,
      history,
    });
  } catch (err) {
    next(err);
  }
};
