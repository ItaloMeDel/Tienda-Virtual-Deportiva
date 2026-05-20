import express from 'express';
import { sendChatMessage, getChatHistory, deleteChatHistory } from '../controllers/chatController.js';
import { attachChatSession, chatRateLimiter } from '../middlewares/chatSecurity.js';
import { validateChatMessage } from '../validators/chatValidator.js';

const router = express.Router();

router.use(chatRateLimiter);
router.use(attachChatSession);

router.post('/message', validateChatMessage, sendChatMessage);
router.get('/history', getChatHistory);
router.delete('/history', deleteChatHistory);

export default router;
