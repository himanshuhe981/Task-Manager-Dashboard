const dotenv = require('dotenv');

dotenv.config();

const BASIC_USER = process.env.BASIC_AUTH_USERNAME || 'admin';
const BASIC_PASS = process.env.BASIC_AUTH_PASSWORD || 'password123';

const login = (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    if (username === BASIC_USER && password === BASIC_PASS) {
      return res.json({ success: true, message: 'Login successful.' });
    }

    return res.status(401).json({ error: 'Invalid credentials.' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  login,
};

