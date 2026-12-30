const { z } = require('zod');

const adminLoginSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  password: z.string().min(1, 'Password is required'),
});

const createAdminSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters'),
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
});

const updateUserStatusSchema = z.object({
  isActive: z.boolean(),
});

module.exports = {
  adminLoginSchema,
  createAdminSchema,
  updateUserStatusSchema,
};
