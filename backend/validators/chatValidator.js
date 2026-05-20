import { z } from 'zod';
import { sanitizeText } from '../utils/sanitize.js';

const messageSchema = z.object({
  message: z.string().trim().min(1).max(1000),
  sessionId: z.string().trim().min(8).max(120).optional(),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().max(1000)
  })).max(10).optional()
});

export const validateChatMessage = (req, res, next) => {
  const parsed = messageSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Mensaje de chat invalido',
      errors: parsed.error.flatten()
    });
  }

  req.body = {
    ...parsed.data,
    message: sanitizeText(parsed.data.message),
    history: parsed.data.history?.map((item) => ({
      role: item.role,
      content: sanitizeText(item.content)
    }))
  };

  next();
};
