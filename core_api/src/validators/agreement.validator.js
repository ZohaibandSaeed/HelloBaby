const { z } = require('zod');

const createProposalSchema = z
  .object({
    doctorId: z.string().uuid('Invalid doctorId'),
    totalAmount: z.number().positive('Total amount must be greater than 0'),
    paymentPlanType: z.enum(['ONE_TIME', 'TWO_INSTALLMENTS', 'MONTHLY']),
    episodesCount: z.number().int().min(1).max(12).optional(),
    conditions: z.string().max(1000).optional(),
  })
  .refine(
    (data) => {
      if (data.paymentPlanType === 'ONE_TIME' && data.episodesCount && data.episodesCount !== 1) {
        return false;
      }
      if (
        data.paymentPlanType === 'TWO_INSTALLMENTS' &&
        data.episodesCount &&
        data.episodesCount !== 2
      ) {
        return false;
      }
      return true;
    },
    { message: 'episodesCount does not match paymentPlanType' }
  );

const respondProposalSchema = z
  .object({
    action: z.enum(['ACCEPT', 'REJECT', 'COUNTER']),
    rejectionReason: z.string().max(500).optional(),
    counterAmount: z.number().positive('Counter amount must be greater than 0').optional(),
    doctorNotes: z.string().max(1000).optional(),
  })
  .refine(
    (data) => {
      if (data.action === 'COUNTER' && !data.counterAmount) {
        return false;
      }
      return true;
    },
    { message: 'counterAmount is required when action is COUNTER' }
  );

const patientRespondSchema = z.object({
  action: z.enum(['ACCEPT', 'REJECT']),
  rejectionReason: z.string().max(500).optional(),
});

module.exports = {
  createProposalSchema,
  respondProposalSchema,
  patientRespondSchema,
};
