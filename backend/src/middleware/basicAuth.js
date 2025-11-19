const dotenv = require('dotenv');

dotenv.config();

const BASIC_USER = process.env.BASIC_AUTH_USERNAME;
const BASIC_PASS = process.env.BASIC_AUTH_PASSWORD;

const unauthorizedResponse = (res) =>
  res
    .status(401)
    .set('WWW-Authenticate', 'Basic realm="TaskManager"')
    .json({ error: 'Unauthorized access. Please provide valid credentials.' });

const basicAuth = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Basic ')) {
    return unauthorizedResponse(res);
  }

  const base64Credentials = authHeader.split(' ')[1];
  const decoded = Buffer.from(base64Credentials, 'base64').toString('utf-8');
  const [username, password] = decoded.split(':');

  if (username === BASIC_USER && password === BASIC_PASS) {
    return next();
  }

  return unauthorizedResponse(res);
};

module.exports = basicAuth;

