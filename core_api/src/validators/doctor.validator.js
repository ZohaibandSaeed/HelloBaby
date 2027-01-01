const { z } = require('zod');

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

const dayScheduleSchema = z.object({
  isOpen: z.boolean(),
  startTime: z.string().regex(timeRegex, 'Use HH:MM format (e.g. 09:00)').nullable().optional(),
  endTime: z.string().regex(timeRegex, 'Use HH:MM format (e.g. 17:00)').nullable().optional(),
});

const availabilitySchema = z.object({
  monday: dayScheduleSchema.optional(),
  tuesday: dayScheduleSchema.optional(),
  wednesday: dayScheduleSchema.optional(),
  thursday: dayScheduleSchema.optional(),
  friday: dayScheduleSchema.optional(),
  saturday: dayScheduleSchema.optional(),
  sunday: dayScheduleSchema.optional(),
});

const updateDoctorProfileSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120).optional(),
    phone: z.string().trim().max(30).optional().nullable(),
    specialization: z.string().trim().max(120).optional().nullable(),
    experienceYears: z.number().int().min(0).max(70).optional().nullable(),
    bio: z.string().trim().max(1500).optional().nullable(),
    hospitalName: z.string().trim().max(150).optional().nullable(),
    hospitalAddress: z.string().trim().max(300).optional().nullable(),
    hospitalPhone: z.string().trim().max(30).optional().nullable(),
    city: z.string().trim().max(100).optional().nullable(),
    consultationFee: z.number().min(0).max(1000000).optional().nullable(),
    availability: availabilitySchema.optional().nullable(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one profile field must be provided',
  });

module.exports = { updateDoctorProfileSchema };
