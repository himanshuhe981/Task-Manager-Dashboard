const express = require('express');
const {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/tasksController');
const { validateTaskPayload } = require('../middleware/validateTaskPayload');

const router = express.Router();

router.get('/', getTasks);
router.post('/', validateTaskPayload, createTask);
router.put('/:id', validateTaskPayload, updateTask);
router.delete('/:id', deleteTask);

module.exports = router;

