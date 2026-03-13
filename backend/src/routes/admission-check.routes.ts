import { Router } from 'express';
import admissionCheckController from '../controllers/admission-check.controller';

const router = Router();

// Public route to check if a class/stream is available for admission
router.get('/check-availability', admissionCheckController.checkAvailability);

export default router;
