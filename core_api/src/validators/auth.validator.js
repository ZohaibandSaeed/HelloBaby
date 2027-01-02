const { z } = require('zod');

const signupSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters'),
  role: z.enum(['PATIENT', 'DOCTOR'], {
    error: 'Role must be PATIENT or DOCTOR',
  }),
  fullName: z.string().min(2, 'Full name must be at least 2 characters').trim(),
  phone: z.string().optional(),
  // Optional role-specific fields on signup
  age: z.number().int().positive().optional(),
  pregnancyWeek: z.number().int().min(1).max(42).optional(),
  specialization: z.string().optional(),
  experienceYears: z.number().int().min(0).optional(),
  bio: z.string().optional(),
});

const signinSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  password: z.string().min(1, 'Password is required'),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

const forgotPasswordRequestOtpSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase().trim(),
});

const forgotPasswordVerifyOtpSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'OTP must be a 6-digit code'),
});

const forgotPasswordResetSchema = z.object({
  resetToken: z.string().min(1, 'Reset token is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters'),
});

const googleAuthSchema = z.object({
  idToken: z.string().min(1, 'Google idToken is required'),
  role: z.enum(['PATIENT', 'DOCTOR'], {
    error: 'Role must be PATIENT or DOCTOR',
  }),
});

const verifyOtpSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'OTP must be a 6-digit code'),
});

const resendOtpSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase().trim(),
});

module.exports = {
  signupSchema,
  signinSchema,
  refreshSchema,
  googleAuthSchema,
  verifyOtpSchema,
  resendOtpSchema,
  forgotPasswordRequestOtpSchema,
  forgotPasswordVerifyOtpSchema,
  forgotPasswordResetSchema,
};
