const pool = require('../db/pool');

const logAction = async ({ action, taskId, updatedContent = null }, client = null) => {
  const query = `
    INSERT INTO audit_logs (action, task_id, updated_content)
    VALUES ($1, $2, $3)
  `;
  const dbClient = client || pool;
  await dbClient.query(query, [action, taskId, updatedContent]);
};

module.exports = {
  logAction,
};

