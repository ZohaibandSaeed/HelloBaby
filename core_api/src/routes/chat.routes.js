const express = require('express');
const chatController = require('../controllers/chat.controller');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Chat
 *   description: Real-time text communication between Patient and Doctor (Pusher + separate Neon DB)
 */

/**
 * @swagger
 * /api/v1/chat/conversations:
 *   get:
 *     summary: List all chat conversations for current user
 *     tags: [Chat]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of conversations with last message
 */
router.get('/conversations', authenticate, chatController.getConversations);

/**
 * @swagger
 * /api/v1/chat/conversations/{conversationId}/messages:
 *   get:
 *     summary: Get message history for a conversation
 *     tags: [Chat]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *     responses:
 *       200:
 *         description: Paginated messages
 *       404:
 *         description: Conversation not found
 */
router.get(
  '/conversations/:conversationId/messages',
  authenticate,
  chatController.getMessages
);

/**
 * @swagger
 * /api/v1/chat/messages:
 *   post:
 *     summary: Send a text message (creates conversation if needed & triggers Pusher)
 *     tags: [Chat]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - recipientUserId
 *               - content
 *             properties:
 *               recipientUserId:
 *                 type: string
 *                 format: uuid
 *                 description: User ID of the Doctor (if Patient) or Patient (if Doctor)
 *               content:
 *                 type: string
 *                 example: Assalam-o-Alaikum Doctor, I wanted to ask about your consultation plan.
 *     responses:
 *       201:
 *         description: Message sent and broadcasted via Pusher
 *       400:
 *         description: Validation error or invalid recipient
 */
router.post('/messages', authenticate, chatController.sendMessage);

/**
 * @swagger
 * /api/v1/chat/pusher/auth:
 *   post:
 *     summary: Authenticate Pusher private channel (private-chat-{conversationId})
 *     tags: [Chat]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - socket_id
 *               - channel_name
 *             properties:
 *               socket_id:
 *                 type: string
 *               channel_name:
 *                 type: string
 *                 example: private-chat-uuid
 *     responses:
 *       200:
 *         description: Pusher auth signature
 *       403:
 *         description: Forbidden
 */
router.post('/pusher/auth', authenticate, chatController.pusherAuth);

module.exports = router;
