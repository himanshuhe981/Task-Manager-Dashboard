const validator = require('validator');
const { sanitizeText } = require('../utils/sanitize');

const MAX_TITLE = 100;
const MAX_DESCRIPTION = 500;
const MAX_NOTES = 1000;

const validateTaskPayload = (req, res, next) => {
  const { title, description, notes } = req.body;

  if (typeof title !== 'string' || typeof description !== 'string') {
    return res.status(400).json({ error: 'Title and description are required.' });
  }

  if (validator.isEmpty(title.trim()) || validator.isEmpty(description.trim())) {
    return res.status(400).json({ error: 'Title and description cannot be empty.' });
  }

  if (!validator.isLength(title, { min: 1, max: MAX_TITLE })) {
    return res
      .status(400)
      .json({ error: `Title must be between 1 and ${MAX_TITLE} characters.` });
  }

  if (!validator.isLength(description, { min: 1, max: MAX_DESCRIPTION })) {
    return res
      .status(400)
      .json({ error: `Description must be between 1 and ${MAX_DESCRIPTION} characters.` });
  }

  const cleanedNotes = notes && typeof notes === 'string' 
    ? sanitizeText(notes, { maxLength: MAX_NOTES })
    : null;

  if (notes && typeof notes === 'string' && !validator.isLength(notes, { max: MAX_NOTES })) {
    return res
      .status(400)
      .json({ error: `Notes must not exceed ${MAX_NOTES} characters.` });
  }

  req.cleanedBody = {
    title: sanitizeText(title, { maxLength: MAX_TITLE }),
    description: sanitizeText(description, { maxLength: MAX_DESCRIPTION }),
    notes: cleanedNotes,
  };

  return next();
};

module.exports = {
  validateTaskPayload,
  MAX_TITLE,
  MAX_DESCRIPTION,
  MAX_NOTES,
};

