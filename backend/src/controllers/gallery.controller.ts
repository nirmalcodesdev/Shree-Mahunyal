import { Response } from 'express';
import { AuthRequest } from '../types';
import GalleryImage from '../models/Gallery.model';
import catchAsync from '../utils/catchAsync';
import { sendSuccess, sendPaginatedResponse } from '../utils/response';
import { getPaginationParams, getSkipValue } from '../utils/pagination';
import { NotFoundError } from '../types';

class GalleryController {
  getAllImages = catchAsync(async (req: AuthRequest, res: Response) => {
    const { page, limit } = getPaginationParams(req.query);
    const skip = getSkipValue(page, limit);

    const filter: any = {};
    if (req.query.category) filter.category = req.query.category;

    const images = await GalleryImage.find(filter).skip(skip).limit(limit).sort({ date: -1 });
    const total = await GalleryImage.countDocuments(filter);

    sendPaginatedResponse(res, images, page, limit, total, 'Gallery images retrieved successfully');
  });

  getImageById = catchAsync(async (req: AuthRequest, res: Response) => {
    const image = await GalleryImage.findById(req.params.id);
    if (!image) {
      throw new NotFoundError('Gallery image not found');
    }
    sendSuccess(res, image, 'Gallery image retrieved successfully');
  });

  createImage = catchAsync(async (req: AuthRequest, res: Response) => {
    const image = await GalleryImage.create(req.body);
    sendSuccess(res, image, 'Gallery image created successfully', 201);
  });

  uploadFiles = catchAsync(async (req: AuthRequest, res: Response): Promise<any> => {
    const files = req.files as Express.Multer.File[];
    
    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded',
      });
    }

    if (files.length > 25) {
      return res.status(400).json({
        success: false,
        message: 'Maximum 25 files can be uploaded at once',
      });
    }

    const { collectionTitle, category, date, description } = req.body;
    
    // Auto-generate collection if multiple files
    const isCollection = files.length > 1;
    const groupId = isCollection ? `collection_${Date.now()}` : undefined;
    const groupTitle = isCollection ? (collectionTitle || `${category} Collection - ${new Date(date).toLocaleDateString()}`) : undefined;

    const uploadedItems = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i] as any;
      const fileUrl = file.path;
      
      // Determine if it's image or video based on mimetype
      const isVideo = file.mimetype.startsWith('video/');
      
      let thumbnailUrl;
      let duration;
      
      if (isVideo) {
        // Generate video thumbnail
        thumbnailUrl = fileUrl.replace('/upload/', '/upload/so_0/').replace(/\.\w+$/, '.jpg');
        duration = file.duration || undefined;
      }

      const itemTitle = files.length === 1 
        ? (collectionTitle || `${category} - ${new Date(date).toLocaleDateString()}`)
        : `${collectionTitle || category} ${i + 1}`;

      const item = await GalleryImage.create({
        title: itemTitle,
        url: fileUrl,
        type: isVideo ? 'video' : 'image',
        category,
        date,
        description,
        thumbnailUrl,
        duration,
        groupId,
        groupTitle,
        orderInGroup: isCollection ? i : undefined,
      });

      uploadedItems.push(item);
    }

    const message = isCollection 
      ? `Successfully uploaded ${uploadedItems.length} files as a collection`
      : 'File uploaded successfully';

    sendSuccess(res, uploadedItems, message, 201);
  });

  updateImage = catchAsync(async (req: AuthRequest, res: Response) => {
    const image = await GalleryImage.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!image) {
      throw new NotFoundError('Gallery image not found');
    }
    sendSuccess(res, image, 'Gallery image updated successfully');
  });

  deleteImage = catchAsync(async (req: AuthRequest, res: Response) => {
    const image = await GalleryImage.findByIdAndDelete(req.params.id);
    if (!image) {
      throw new NotFoundError('Gallery image not found');
    }
    sendSuccess(res, null, 'Gallery image deleted successfully');
  });

  deleteCollection = catchAsync(async (req: AuthRequest, res: Response) => {
    const { groupId } = req.params;
    const result = await GalleryImage.deleteMany({ groupId });
    sendSuccess(res, { deletedCount: result.deletedCount }, `Deleted ${result.deletedCount} items from collection`);
  });
}

export default new GalleryController();
