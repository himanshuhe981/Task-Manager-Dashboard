const validator = require('validator');
const pool = require('../db/pool');
const { logAction } = require('../utils/auditLogger');
const { MAX_TITLE, MAX_DESCRIPTION } = require('../middleware/validateTaskPayload');

const sanitizeSearch = (input) => {
  if (!input || typeof input !== 'string') return '';
  return validator.escape(input.trim()).slice(0, MAX_TITLE);
};

const getTasks = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 5, 1), 50);
    const search = sanitizeSearch(req.query.search);
    const offset = (page - 1) * limit;

    const values = [];
    let whereClause = '';
    if (search) {
      values.push(`%${search}%`);
      values.push(`%${search}%`);
      whereClause = 'WHERE title ILIKE $1 OR description ILIKE $2';
    }

    const countQuery = `SELECT COUNT(*) AS total FROM tasks ${whereClause}`;
    const countResult = await pool.query(countQuery, values);
    const total = parseInt(countResult.rows[0].total, 10);

    const dataValues = search ? [...values, limit, offset] : [limit, offset];
    const dataQuery = `
      SELECT id, title, description, notes, created_at
      FROM tasks
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${dataValues.length - 1} OFFSET $${dataValues.length}
    `;

    const rows = await pool.query(dataQuery, dataValues);

    res.json({
      data: rows.rows,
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

const createTask = async (req, res, next) => {
  try {
    const { title, description, notes } = req.cleanedBody;
    const insertQuery = `
      INSERT INTO tasks (title, description, notes)
      VALUES ($1, $2, $3)
      RETURNING id, title, description, notes, created_at
    `;
    const result = await pool.query(insertQuery, [title, description, notes]);
    const createdTask = result.rows[0];

    await logAction({
      action: 'Create Task',
      taskId: createdTask.id,
      updatedContent: createdTask,
    });

    res.status(201).json(createdTask);
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const taskId = parseInt(req.params.id, 10);
    if (Number.isNaN(taskId)) {
      return res.status(400).json({ error: 'Invalid task id.' });
    }

    const { title, description, notes } = req.cleanedBody;

    const existing = await pool.query('SELECT * FROM tasks WHERE id = $1', [taskId]);
    if (existing.rowCount === 0) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    const fieldsToUpdate = [];
    const values = [];
    let idx = 1;
    const updatedContent = {};

    if (title && title !== existing.rows[0].title) {
      fieldsToUpdate.push(`title = $${idx++}`);
      values.push(title);
      updatedContent.title = title;
    }
    if (description && description !== existing.rows[0].description) {
      fieldsToUpdate.push(`description = $${idx++}`);
      values.push(description);
      updatedContent.description = description;
    }
    if (notes !== undefined && notes !== existing.rows[0].notes) {
      fieldsToUpdate.push(`notes = $${idx++}`);
      values.push(notes);
      updatedContent.notes = notes;
    }

    if (!fieldsToUpdate.length) {
      return res.status(200).json(existing.rows[0]);
    }

    values.push(taskId);

    const updateQuery = `
      UPDATE tasks
      SET ${fieldsToUpdate.join(', ')}
      WHERE id = $${idx}
      RETURNING id, title, description, notes, created_at
    `;
    const updated = await pool.query(updateQuery, values);

    await logAction({
      action: 'Update Task',
      taskId,
      updatedContent,
    });

    return res.json(updated.rows[0]);
  } catch (error) {
    return next(error);
  }
};

const deleteTask = async (req, res, next) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const taskId = parseInt(req.params.id, 10);
    if (Number.isNaN(taskId)) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Invalid task id.' });
    }

    const existing = await client.query('SELECT * FROM tasks WHERE id = $1', [taskId]);
    if (existing.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Task not found.' });
    }

    const task = existing.rows[0];

    // Delete the task
    await client.query('DELETE FROM tasks WHERE id = $1', [taskId]);

    // Log the deletion before renumbering (use transaction client)
    await logAction(
      {
        action: 'Delete Task',
        taskId,
        updatedContent: {
          title: task.title,
          description: task.description,
          notes: task.notes,
        },
      },
      client,
    );

    // Get all remaining tasks ordered by created_at
    const remainingTasks = await client.query(
      'SELECT id, title, description, notes, created_at FROM tasks ORDER BY created_at ASC',
    );

    if (remainingTasks.rows.length > 0) {
      // Delete all remaining tasks so we can reinsert with sequential IDs
      await client.query('DELETE FROM tasks');

      const idMapping = [];
      for (let i = 0; i < remainingTasks.rows.length; i += 1) {
        const taskRow = remainingTasks.rows[i];
        const newId = i + 1;
        const oldId = taskRow.id;

        await client.query(
          `INSERT INTO tasks (id, title, description, notes, created_at)
           VALUES ($1, $2, $3, $4, $5)`,
          [newId, taskRow.title, taskRow.description, taskRow.notes, taskRow.created_at],
        );

        if (oldId !== newId) {
          idMapping.push({ oldId, newId });
        }
      }

      if (idMapping.length) {
        for (const mapping of idMapping) {
          // eslint-disable-next-line no-await-in-loop
          await client.query('UPDATE audit_logs SET task_id = $1 WHERE task_id = $2', [
            mapping.newId,
            mapping.oldId,
          ]);
        }
      }

      // Reset the sequence so the next insert continues after the last ID
      const maxId = remainingTasks.rows.length;
      await client.query(`SELECT setval('tasks_id_seq', $1, true)`, [maxId]);
    } else {
      // If no tasks remain, reset sequence so the next insert starts at 1
      await client.query(`SELECT setval('tasks_id_seq', 1, false)`);
    }

    await client.query('COMMIT');
    return res.json({ message: 'Task deleted successfully.' });
  } catch (error) {
    await client.query('ROLLBACK');
    return next(error);
  } finally {
    client.release();
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
};

