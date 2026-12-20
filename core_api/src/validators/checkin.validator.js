const { z } = require('zod');

const createCheckInSchema = z.object({
  bpSystolic: z.number().int().min(60).max(250).optional(),
  bpDiastolic: z.number().int().min(40).max(150).optional(),
  hasFever: z.boolean().optional(),
  temperature: z.number().min(95).max(108).optional(),
  weightKg: z.number().min(30).max(250).optional(),
  painLevel: z.number().int().min(1).max(5).optional(),
  painLocation: z.string().max(100).optional(),
  fatigueLevel: z.number().int().min(1).max(5).optional(),
  nauseaLevel: z.number().int().min(1).max(5).optional(),
  hasSwelling: z.boolean().optional(),
  sleepHours: z.number().min(0).max(24).optional(),
  waterGlasses: z.number().int().min(0).max(30).optional(),
  planAdherence: z.enum(['YES', 'PARTIALLY', 'NO']).optional(),
  notes: z.string().max(1000).optional(),
});

module.exports = { createCheckInSchema };
