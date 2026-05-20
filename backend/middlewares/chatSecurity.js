import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'crypto';

export const chatRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Demasiadas consultas al asistente. Intenta nuevamente en un momento.'
  }
});

export const attachChatSession = (req, res, next) => {
  const requestedSession = req.body?.sessionId || req.headers['x-chat-session-id'];
  req.chatSessionId = requestedSession || randomUUID();

  const token = req.headers.authorization?.split(' ')[1];
  if (token && process.env.JWT_SECRET) {
    try {
      req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      req.user = null;
    }
  }

  next();
};
