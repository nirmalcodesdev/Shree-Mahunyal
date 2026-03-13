import { Router } from 'express';
import multer from 'multer';
import galleryController from '../controllers/gallery.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { imageStorage } from '../config/cloudinary';

// Configure multer for mixed uploads (images and videos, max 25 files)
const uploadMultipleFiles = multer({
  storage: imageStorage, // Cloudinary handles both images and videos
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB per file (accommodates videos)
  fileFilter: (_req, file, cb) => {
    const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    const allowedVideoTypes = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm'];
    
    if (allowedImageTypes.includes(file.mimetype) || allowedVideoTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only image and video files are allowed'));
    }
  },
});

const router = Router();

// Public routes
router.get('/', galleryController.getAllImages);
router.get('/:id', galleryController.getImageById);

// Protected routes
router.use(authenticate);
router.use(authorize('admin'));

router.post('/', galleryController.createImage);
router.post('/upload', uploadMultipleFiles.array('files', 25), galleryController.uploadFiles);
router.put('/:id', galleryController.updateImage);
router.delete('/:id', galleryController.deleteImage);
router.delete('/collection/:groupId', galleryController.deleteCollection);

export default router;
