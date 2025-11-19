const pool = require('../db/pool');
const validator = require('validator');
const { sanitizeText } = require('../utils/sanitize');

const MAX_LOG_NOTES = 500;

const getLogs = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const offset = (page - 1) * limit;

    const countResult = await pool.query('SELECT COUNT(*) AS total FROM audit_logs');
    const total = parseInt(countResult.rows[0].total, 10);

    const logsResult = await pool.query(
      `
        SELECT id, timestamp, action, task_id, updated_content, notes
        FROM audit_logs
        ORDER BY timestamp DESC
        LIMIT $1 OFFSET $2
      `,
      [limit, offset],
    );

    res.json({
      data: logsResult.rows,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateLogNotes = async (req, res, next) => {
  try {
    const logId = parseInt(req.params.id, 10);
    if (Number.isNaN(logId)) {
      return res.status(400).json({ error: 'Invalid log id.' });
    }

    const { notes } = req.body;

    if (notes !== undefined && notes !== null) {
      if (typeof notes !== 'string') {
        return res.status(400).json({ error: 'Notes must be a string.' });
      }

      if (notes.length > MAX_LOG_NOTES) {
        return res
          .status(400)
          .json({ error: `Notes must not exceed ${MAX_LOG_NOTES} characters.` });
      }
    }

    const existing = await pool.query('SELECT * FROM audit_logs WHERE id = $1', [logId]);
    if (existing.rowCount === 0) {
      return res.status(404).json({ error: 'Audit log not found.' });
    }

    const cleanedNotes = notes && notes.trim() 
      ? sanitizeText(notes.trim(), { maxLength: MAX_LOG_NOTES })
      : null;

    const result = await pool.query(
      'UPDATE audit_logs SET notes = $1 WHERE id = $2 RETURNING id, timestamp, action, task_id, updated_content, notes',
      [cleanedNotes, logId],
    );

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLogs,
  updateLogNotes,
};

