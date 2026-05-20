import express from 'express';
import * as cartController from '../controllers/cartController.js';
import { authenticate } from '../middlewares/auth.js';

const router = express.Router();

router.use(authenticate);

router.get('/', cartController.getCart);
router.post('/items', cartController.addItem);
router.delete('/items/:itemId', cartController.removeItem);
router.patch('/items/:itemId', cartController.updateItem);
router.get('/total', cartController.getTotal);

export default router;
