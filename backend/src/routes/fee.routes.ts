import { Router } from 'express';
import feeController from '../controllers/fee.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', feeController.getAllFeePayments);
router.get('/:id', feeController.getFeePaymentById);

// Admin only routes
router.post('/', authorize('admin'), feeController.createFeePayment);
router.put('/:id', authorize('admin'), feeController.updateFeePayment);
router.delete('/:id', authorize('admin'), feeController.deleteFeePayment);

export default router;
