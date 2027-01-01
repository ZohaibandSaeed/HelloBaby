const { z } = require('zod');

const updateDoctorProfileSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120).optional(),
    phone: z.string().trim().max(30).optional().nullable(),
    specialization: z.string().trim().max(120).optional().nullable(),
    experienceYears: z.number().int().min(0).max(70).optional().nullable(),
    bio: z.string().trim().max(1500).optional().nullable(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one profile field must be provided',
  });

module.exports = { updateDoctorProfileSchema };
