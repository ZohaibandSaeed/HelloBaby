const { z } = require('zod');

const sendMessageSchema = z.object({
  recipientUserId: z.string().uuid('Invalid recipientUserId'),
  content: z
    .string()
    .trim()
    .min(1, 'Message cannot be empty')
    .max(2000, 'Message is too long (max 2000 characters)'),
});

const pusherAuthSchema = z.object({
  socket_id: z.string().min(1),
  channel_name: z.string().min(1),
});

module.exports = { sendMessageSchema, pusherAuthSchema };
