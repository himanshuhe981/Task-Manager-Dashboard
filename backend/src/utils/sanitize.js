const sanitizeHtml = require('sanitize-html');
const validator = require('validator');

const sanitizeText = (value, { maxLength }) => {
  if (typeof value !== 'string') return '';

  let sanitized = sanitizeHtml(value, {
    allowedTags: [],
    allowedAttributes: {},
    disallowedTagsMode: 'discard',
  });

  sanitized = validator.stripLow(sanitized, true).trim();
  sanitized = validator.escape(sanitized);

  if (maxLength) {
    sanitized = validator.isLength(sanitized, { max: maxLength })
      ? sanitized
      : sanitized.slice(0, maxLength);
  }

  return sanitized;
};

module.exports = {
  sanitizeText,
};

