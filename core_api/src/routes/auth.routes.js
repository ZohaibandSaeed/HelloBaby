const express = require('express');
const { rateLimit } = require('express-rate-limit');
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});

const resetOtpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many password reset attempts, please try again later.' },
});

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication & User Session Management
 */

/**
 * @swagger
 * /api/v1/auth/signup:
 *   post:
 *     summary: Register a new Patient or Doctor
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - role
 *               - fullName
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: patient@example.com
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 example: StrongPass123
 *               role:
 *                 type: string
 *                 enum: [PATIENT, DOCTOR]
 *                 example: PATIENT
 *               fullName:
 *                 type: string
 *                 example: Ayesha Khan
 *               phone:
 *                 type: string
 *                 example: "+923001234567"
 *               age:
 *                 type: integer
 *                 description: Patient only
 *                 example: 26
 *               pregnancyWeek:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 42
 *                 description: Patient only
 *                 example: 16
 *               specialization:
 *                 type: string
 *                 description: Doctor only
 *                 example: Gynecologist
 *               experienceYears:
 *                 type: integer
 *                 description: Doctor only
 *                 example: 7
 *               bio:
 *                 type: string
 *                 description: Doctor only
 *                 example: Senior prenatal specialist
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Validation failed
 *       409:
 *         description: Email already registered
 */
router.post('/signup', authLimiter, authController.signup);

/**
 * @swagger
 * /api/v1/auth/signin:
 *   post:
 *     summary: Sign in with email and password
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: patient@example.com
 *               password:
 *                 type: string
 *                 example: StrongPass123
 *     responses:
 *       200:
 *         description: Signed in successfully (returns user, accessToken, refreshToken)
 *       401:
 *         description: Invalid email or password
 */
router.post('/signin', authLimiter, authController.signin);

/**
 * @swagger
 * /api/v1/auth/refresh:
 *   post:
 *     summary: Refresh access token using refreshToken
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - refreshToken
 *             properties:
 *               refreshToken:
 *                 type: string
 *     responses:
 *       200:
 *         description: New accessToken and refreshToken issued
 *       401:
 *         description: Invalid or revoked refresh token
 */
router.post('/refresh', authLimiter, authController.refresh);

/**
 * @swagger
 * /api/v1/auth/logout:
 *   post:
 *     summary: Logout and revoke refresh token
 *     tags: [Auth]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Logged out successfully
 *       401:
 *         description: Unauthorized
 */
router.post('/logout', authenticate, authController.logout);

/**
 * @swagger
 * /api/v1/auth/me:
 *   get:
 *     summary: Get current authenticated user and profile
 *     tags: [Auth]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Current user profile
 *       401:
 *         description: Unauthorized
 */
router.get('/me', authenticate, authController.me);

/**
 * @swagger
 * /api/v1/auth/forgot-password/request-otp:
 *   post:
 *     summary: Step 1 — Send a 6-digit password reset OTP to email (10-minute expiry)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: patient@example.com
 *     responses:
 *       200:
 *         description: Password reset OTP sent to email
 *       400:
 *         description: Validation failed
 *       403:
 *         description: Account is blocked
 *       404:
 *         description: No account found with this email
 */
router.post(
  '/forgot-password/request-otp',
  resetOtpLimiter,
  authController.requestPasswordResetOtp
);

/**
 * @swagger
 * /api/v1/auth/forgot-password/verify-otp:
 *   post:
 *     summary: Step 2 — Verify password reset OTP and get short-lived resetToken
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - otp
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: patient@example.com
 *               otp:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: OTP verified — returns resetToken valid for 10 minutes
 *       400:
 *         description: Invalid or expired OTP
 *       403:
 *         description: Account is blocked
 *       404:
 *         description: No account found with this email
 */
router.post(
  '/forgot-password/verify-otp',
  resetOtpLimiter,
  authController.verifyPasswordResetOtp
);

/**
 * @swagger
 * /api/v1/auth/forgot-password/reset:
 *   post:
 *     summary: Step 3 — Set new password using verified resetToken (single-use)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - resetToken
 *               - newPassword
 *             properties:
 *               resetToken:
 *                 type: string
 *                 description: Token returned from /forgot-password/verify-otp
 *               newPassword:
 *                 type: string
 *                 minLength: 8
 *                 example: NewStrongPass123
 *     responses:
 *       200:
 *         description: Password reset successfully (all refresh tokens revoked)
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Invalid, expired, or already-used resetToken
 *       403:
 *         description: Account is blocked
 *       404:
 *         description: Account not found
 */
router.post(
  '/forgot-password/reset',
  resetOtpLimiter,
  authController.resetPassword
);

/**
 * @swagger
 * /api/v1/auth/google:
 *   post:
 *     summary: Sign in or Sign up with Google OAuth ID token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - idToken
 *               - role
 *             properties:
 *               idToken:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [PATIENT, DOCTOR]
 *     responses:
 *       200:
 *         description: Authenticated successfully (returns user, accessToken, refreshToken)
 *       401:
 *         description: Invalid Google token
 *       403:
 *         description: Email already registered with a different role
 */
router.post('/google', authLimiter, authController.googleAuth);

/**
 * @swagger
 * /api/v1/auth/verify-otp:
 *   post:
 *     summary: Verify email using 6-digit OTP (10-minute expiry)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - otp
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: patient@example.com
 *               otp:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Email verified successfully (returns user, accessToken, refreshToken)
 *       400:
 *         description: Invalid or expired OTP
 *       404:
 *         description: Account not found
 */
router.post('/verify-otp', authLimiter, authController.verifyOtp);

/**
 * @swagger
 * /api/v1/auth/resend-otp:
 *   post:
 *     summary: Send a new 6-digit OTP to email (10-minute expiry)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: patient@example.com
 *     responses:
 *       200:
 *         description: New verification code sent
 *       400:
 *         description: Email already verified
 *       404:
 *         description: Account not found
 */
router.post('/resend-otp', authLimiter, authController.resendOtp);

module.exports = router;
