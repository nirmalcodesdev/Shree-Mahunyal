import { Router } from 'express';
import noticeController from '../controllers/notice.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import {
  createNoticeSchema,
  updateNoticeSchema,
  getNoticeSchema,
} from '../validators/notice.validator';

const router = Router();

// Public routes
router.get('/', noticeController.getAllNotices);
router.get('/:id', validate(getNoticeSchema), noticeController.getNoticeById);
router.post('/:id/view', noticeController.incrementViewCount);

// Protected routes
router.use(authenticate);
router.use(authorize('admin'));

router.post('/', validate(createNoticeSchema), noticeController.createNotice);
router.put('/:id', validate(updateNoticeSchema), noticeController.updateNotice);
router.delete('/:id', noticeController.deleteNotice);

export default router;
