const jwt = require('jsonwebtoken');
const { getDb } = require('../database/db');
const { JWT_SECRET } = require('../config/env');
const { evaluateBodySystemConnections } = require('../services/wellnessService');
const { explainBodySystem } = require('../services/aiService');

function getOptionalUserId(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  try {
    const decoded = jwt.verify(authHeader.slice(7).trim(), JWT_SECRET);
    return decoded.userId || null;
  } catch {
    return null;
  }
}

function formatSystemRow(row, connectionInfo = null) {
  return {
    id: row.id,
    slug: row.slug,
    system_name: row.system_name,
    organ_name: row.organ_name,
    main_function: row.main_function,
    description: row.description,
    lifestyle_connections: JSON.parse(row.lifestyle_connections || '[]'),
    unhealthy_effects: JSON.parse(row.unhealthy_effects || '[]'),
    healthy_suggestions: JSON.parse(row.healthy_suggestions || '[]'),
    user_connection: connectionInfo,
  };
}

exports.getAllSystems = (req, res, next) => {
  try {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM body_systems ORDER BY id ASC').all();

    const userId = getOptionalUserId(req);
    let connections = null;
    if (userId) {
      const latestRecord = db
        .prepare('SELECT * FROM lifestyle_records WHERE user_id = ? ORDER BY recorded_at DESC, id DESC LIMIT 1')
        .get(userId);
      connections = evaluateBodySystemConnections(latestRecord);
    }

    const systems = rows.map((row) =>
      formatSystemRow(row, connections ? connections[row.slug] || null : null)
    );

    return res.status(200).json({
      success: true,
      systems,
    });
  } catch (err) {
    next(err);
  }
};

exports.getSystemById = async (req, res, next) => {
  try {
    const param = String(req.params.id || '').trim();
    const db = getDb();

    const row = /^\d+$/.test(param)
      ? db.prepare('SELECT * FROM body_systems WHERE id = ?').get(Number(param))
      : db.prepare('SELECT * FROM body_systems WHERE slug = ?').get(param.toLowerCase());

    if (!row) {
      return res.status(404).json({
        success: false,
        message: 'Body system not found.',
      });
    }

    const userId = getOptionalUserId(req);
    let latestRecord = null;
    let connectionInfo = null;
    if (userId) {
      latestRecord = db
        .prepare('SELECT * FROM lifestyle_records WHERE user_id = ? ORDER BY recorded_at DESC, id DESC LIMIT 1')
        .get(userId);
      const connections = evaluateBodySystemConnections(latestRecord);
      connectionInfo = connections[row.slug] || null;
    }

    const formatted = formatSystemRow(row, connectionInfo);

    if (req.query.includeAi === 'true') {
      const aiInsight = await explainBodySystem(formatted, latestRecord);
      formatted.ai_explanation = aiInsight.explanation;
      formatted.ai_source = aiInsight.source;
    }

    return res.status(200).json({
      success: true,
      system: formatted,
    });
  } catch (err) {
    next(err);
  }
};
