/* eslint-disable no-unused-vars */
const errorHandler = (err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  const message = err.message || 'Unexpected error occurred.';
  res.status(status).json({ error: message });
};

module.exports = errorHandler;

