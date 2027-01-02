const crypto = require('crypto');
const nodemailer = require('nodemailer');
const env = require('../config/env');

let transporter = null;

function getTransporter() {
  if (!transporter) {
    if (!env.smtp.email || !env.smtp.appPassword) {
      const err = new Error('SMTP credentials are not configured');
      err.statusCode = 500;
      throw err;
    }
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: env.smtp.email,
        pass: env.smtp.appPassword,
      },
    });
  }
  return transporter;
}

function generateOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

async function sendOtpEmail(toEmail, otp) {
  await getTransporter().sendMail({
    from: `"Hello Baby" <${env.smtp.email}>`,
    to: toEmail,
    subject: 'Your Hello Baby Verification Code',
    html: `
      <div style="font-family: Arial, sans-serif; padding: 24px; max-width: 480px; margin: auto; border: 1px solid #eee; border-radius: 12px;">
        <h2 style="color: #49222C; margin-top: 0;">Hello Baby Email Verification</h2>
        <p>Use the following 6-digit code to verify your email address:</p>
        <div style="font-size: 32px; font-weight: bold; letter-spacing: 6px; padding: 16px; background: #F5EBDD; border-radius: 8px; text-align: center; color: #1A1A1A;">
          ${otp}
        </div>
        <p style="color: #666; font-size: 13px; margin-top: 16px;">
          This code will expire in <strong>10 minutes</strong>. If you did not request this, please ignore this email.
        </p>
      </div>
    `,
  });
}

async function sendPasswordResetOtpEmail(toEmail, otp) {
  await getTransporter().sendMail({
    from: `"Hello Baby" <${env.smtp.email}>`,
    to: toEmail,
    subject: 'Reset Your Hello Baby Password',
    html: `
      <div style="font-family: Arial, sans-serif; padding: 24px; max-width: 480px; margin: auto; border: 1px solid #eee; border-radius: 12px;">
        <h2 style="color: #49222C; margin-top: 0;">Password Reset Request</h2>
        <p>Use the following 6-digit code to verify your identity and reset your password:</p>
        <div style="font-size: 32px; font-weight: bold; letter-spacing: 6px; padding: 16px; background: #F5EBDD; border-radius: 8px; text-align: center; color: #1A1A1A;">
          ${otp}
        </div>
        <p style="color: #666; font-size: 13px; margin-top: 16px;">
          This code will expire in <strong>10 minutes</strong>. If you did not request a password reset, please ignore this email — your password will remain unchanged.
        </p>
      </div>
    `,
  });
}

module.exports = { generateOtp, sendOtpEmail, sendPasswordResetOtpEmail };
