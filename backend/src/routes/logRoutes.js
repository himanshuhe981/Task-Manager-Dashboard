const express = require('express');
const { getLogs, updateLogNotes } = require('../controllers/logsController');

const router = express.Router();

router.get('/', getLogs);
router.put('/:id/notes', updateLogNotes);

module.exports = router;

