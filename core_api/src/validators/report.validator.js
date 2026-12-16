const { z } = require('zod');

const createReportSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(150),
  reportType: z
    .enum(['LAB_TEST', 'ULTRASOUND', 'PRESCRIPTION', 'OTHER'])
    .optional(),
  isPublic: z
    .union([z.boolean(), z.enum(['true', 'false'])])
    .optional()
    .transform((val) => val === true || val === 'true'),
  notes: z.string().max(1000).optional(),
});

const toggleVisibilitySchema = z.object({
  isPublic: z.boolean(),
});

module.exports = { createReportSchema, toggleVisibilitySchema };
