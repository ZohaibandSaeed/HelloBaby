const jwt = require('jsonwebtoken');
const env = require('../config/env');

function signAccessToken(payload) {
  return jwt.sign(payload, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpiresIn,
  });
}

function signRefreshToken(payload) {
  return jwt.sign(payload, env.jwt.refreshSecret, {
    expiresIn: env.jwt.refreshExpiresIn,
  });
}

function verifyAccessToken(token) {
  return jwt.verify(token, env.jwt.accessSecret);
}

function verifyRefreshToken(token) {
  return jwt.verify(token, env.jwt.refreshSecret);
}

function signPasswordResetToken(payload) {
  return jwt.sign(
    { ...payload, purpose: 'PASSWORD_RESET' },
    env.jwt.accessSecret,
    { expiresIn: '10m' }
  );
}

function verifyPasswordResetToken(token) {
  const decoded = jwt.verify(token, env.jwt.accessSecret);
  if (decoded.purpose !== 'PASSWORD_RESET') {
    throw new Error('Invalid password reset token');
  }
  return decoded;
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  signPasswordResetToken,
  verifyPasswordResetToken,
};
