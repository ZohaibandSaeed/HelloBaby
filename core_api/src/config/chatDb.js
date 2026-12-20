const { PrismaClient } = require('@prisma/chat-client');

const chatPrisma = new PrismaClient();

module.exports = chatPrisma;
