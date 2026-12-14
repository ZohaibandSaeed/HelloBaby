const prisma = require('../config/db');
const chatPrisma = require('../config/chatDb');
const pusher = require('../config/pusher');
const {
  sendMessageSchema,
  pusherAuthSchema,
} = require('../validators/chat.validator');

async function getConversations(req, res, next) {
  try {
    const userId = req.user.id;
    const where =
      req.user.role === 'PATIENT'
        ? { patientUserId: userId }
        : { doctorUserId: userId };

    const conversations = await chatPrisma.conversation.findMany({
      where,
      orderBy: { lastMessageAt: 'desc' },
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    return res.json({ conversations });
  } catch (err) {
    return next(err);
  }
}

async function getMessages(req, res, next) {
  try {
    const { conversationId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const take = Math.min(Number(limit) || 50, 100);
    const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

    const conversation = await chatPrisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (
      !conversation ||
      (conversation.patientUserId !== req.user.id &&
        conversation.doctorUserId !== req.user.id)
    ) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    const messages = await chatPrisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });

    return res.json({
      conversationId,
      messages: messages.reverse(),
    });
  } catch (err) {
    return next(err);
  }
}

async function sendMessage(req, res, next) {
  try {
    const data = sendMessageSchema.parse(req.body);
    const senderUserId = req.user.id;

    if (senderUserId === data.recipientUserId) {
      return res.status(400).json({ error: 'Cannot send message to yourself' });
    }

    const recipient = await prisma.user.findUnique({
      where: { id: data.recipientUserId },
      select: { id: true, role: true },
    });

    if (!recipient) {
      return res.status(404).json({ error: 'Recipient not found' });
    }

    if (recipient.role === req.user.role) {
      return res.status(400).json({
        error: 'Communication is only allowed between a Patient and a Doctor',
      });
    }

    const patientUserId =
      req.user.role === 'PATIENT' ? senderUserId : recipient.id;
    const doctorUserId =
      req.user.role === 'DOCTOR' ? senderUserId : recipient.id;

    const conversation = await chatPrisma.conversation.upsert({
      where: {
        patientUserId_doctorUserId: { patientUserId, doctorUserId },
      },
      update: { lastMessageAt: new Date() },
      create: { patientUserId, doctorUserId },
    });

    const message = await chatPrisma.message.create({
      data: {
        conversationId: conversation.id,
        senderUserId,
        content: data.content,
      },
    });

    // Trigger real-time event on private channel
    await pusher.trigger(`private-chat-${conversation.id}`, 'new-message', {
      message,
    });

    return res.status(201).json({ conversationId: conversation.id, message });
  } catch (err) {
    return next(err);
  }
}

async function pusherAuth(req, res, next) {
  try {
    const { socket_id, channel_name } = pusherAuthSchema.parse(req.body);

    const prefix = 'private-chat-';
    if (!channel_name.startsWith(prefix)) {
      return res.status(403).json({ error: 'Invalid channel' });
    }

    const conversationId = channel_name.slice(prefix.length);
    const conversation = await chatPrisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (
      !conversation ||
      (conversation.patientUserId !== req.user.id &&
        conversation.doctorUserId !== req.user.id)
    ) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const authResponse = pusher.authorizeChannel(socket_id, channel_name);
    return res.send(authResponse);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getConversations,
  getMessages,
  sendMessage,
  pusherAuth,
};
