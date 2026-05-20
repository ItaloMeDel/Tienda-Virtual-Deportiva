import express from 'express';
import * as productController from '../controllers/productController.js';
import { authenticate, authorize } from '../middlewares/auth.js';

const router = express.Router();

router.get('/', productController.getAll);
router.get('/:id', productController.getById);
router.post('/', authenticate, authorize(['admin']), productController.create);
router.put('/:id', authenticate, authorize(['admin']), productController.update);
router.delete('/:id', authenticate, authorize(['admin']), productController.deleteProduct);

export default router;
