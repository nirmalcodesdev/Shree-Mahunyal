import { Router } from 'express';
import contactController from '../controllers/contact.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

// Public route - Submit contact form
router.post('/', contactController.submitContact);

// Protected routes - Admin only
router.use(authenticate);
router.use(authorize('admin'));

router.get('/', contactController.getAllContacts);
router.get('/stats', contactController.getContactStats);
router.get('/:id', contactController.getContactById);
router.put('/:id', contactController.updateContact);
router.delete('/:id', contactController.deleteContact);

export default router;
