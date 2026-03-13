import { Router } from 'express';
import admissionController from '../controllers/admission.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import { createAdmissionSchema, updateAdmissionSchema, admissionQuerySchema } from '../validators/admission.validator';

const router = Router();

// Public route for admission application
router.post('/', validate(createAdmissionSchema), admissionController.createAdmission);

// Protected routes
router.use(authenticate);

router.get('/', authorize('admin'), validate(admissionQuerySchema), admissionController.getAllAdmissions);
router.get('/:id', authorize('admin'), admissionController.getAdmissionById);
router.put('/:id', authorize('admin'), validate(updateAdmissionSchema), admissionController.updateAdmission);
router.delete('/:id', authorize('admin'), admissionController.deleteAdmission);

export default router;
