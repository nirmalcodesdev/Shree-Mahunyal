import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import libraryController from '../controllers/library.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'library-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB limit
  fileFilter: (_req, file, cb) => {
    const allowedTypes = /pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only PDF and DOC files are allowed'));
  }
});

router.use(authenticate);

router.get('/', libraryController.getAllItems);
router.get('/:id', libraryController.getItemById);
router.get('/:id/download', libraryController.downloadFile);
router.post('/:id/download', libraryController.incrementDownloads);

// Admin only routes
router.post('/', authorize('admin'), libraryController.createItem);
router.post('/upload', authorize('admin'), upload.single('file'), libraryController.uploadFile);
router.put('/:id', authorize('admin'), libraryController.updateItem);
router.delete('/:id', authorize('admin'), libraryController.deleteItem);

export default router;
