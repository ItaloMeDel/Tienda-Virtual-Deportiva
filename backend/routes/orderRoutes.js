import express from 'express';
import * as orderController from '../controllers/orderController.js';
import { authenticate, authorize } from '../middlewares/auth.js';

const router = express.Router();

router.use(authenticate);

router.post('/', orderController.create);
router.get('/user', orderController.getUserOrders);
router.get('/:id', orderController.getById);
router.patch('/:id/status', authorize(['admin']), orderController.updateStatus);

export default router;
