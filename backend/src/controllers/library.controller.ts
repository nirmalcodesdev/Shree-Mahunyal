import { Response } from 'express';
import { AuthRequest } from '../types';
import LibraryItem from '../models/LibraryItem.model';
import catchAsync from '../utils/catchAsync';
import { sendSuccess, sendPaginatedResponse } from '../utils/response';
import { getPaginationParams, getSkipValue } from '../utils/pagination';
import { NotFoundError } from '../types';
import path from 'path';
import fs from 'fs';

class LibraryController {
  getAllItems = catchAsync(async (req: AuthRequest, res: Response) => {
    const { page, limit } = getPaginationParams(req.query);
    const skip = getSkipValue(page, limit);

    const filter: any = {};
    if (req.query.class) filter.class = req.query.class;
    if (req.query.subject) filter.subject = req.query.subject;
    if (req.query.type) filter.type = req.query.type;

    if (req.query.search) {
      filter.$text = { $search: req.query.search as string };
    }

    const items = await LibraryItem.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 });
    const total = await LibraryItem.countDocuments(filter);

    sendPaginatedResponse(res, items, page, limit, total, 'Library items retrieved successfully');
  });

  getItemById = catchAsync(async (req: AuthRequest, res: Response) => {
    const item = await LibraryItem.findById(req.params.id);
    if (!item) {
      throw new NotFoundError('Library item not found');
    }
    sendSuccess(res, item, 'Library item retrieved successfully');
  });

  createItem = catchAsync(async (req: AuthRequest, res: Response) => {
    const item = await LibraryItem.create(req.body);
    sendSuccess(res, item, 'Library item created successfully', 201);
  });

  updateItem = catchAsync(async (req: AuthRequest, res: Response) => {
    const item = await LibraryItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) {
      throw new NotFoundError('Library item not found');
    }
    sendSuccess(res, item, 'Library item updated successfully');
  });

  deleteItem = catchAsync(async (req: AuthRequest, res: Response) => {
    const item = await LibraryItem.findByIdAndDelete(req.params.id);
    if (!item) {
      throw new NotFoundError('Library item not found');
    }
    sendSuccess(res, null, 'Library item deleted successfully');
  });

  incrementDownloads = catchAsync(async (req: AuthRequest, res: Response) => {
    const item = await LibraryItem.findByIdAndUpdate(
      req.params.id,
      { $inc: { downloads: 1 } },
      { new: true }
    );
    if (!item) {
      throw new NotFoundError('Library item not found');
    }
    sendSuccess(res, item, 'Download count incremented');
  });

  uploadFile = catchAsync(async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No file uploaded' });
      return;
    }

    const { title, author, subject, class: className, type, description } = req.body;

    // Create library item with file info
    const item = await LibraryItem.create({
      title,
      author,
      subject,
      class: className,
      type,
      description,
      fileUrl: `/uploads/${req.file.filename}`,
      fileSize: `${(req.file.size / 1024).toFixed(2)} KB`,
      uploadedBy: req.user?.email || 'Admin',
      uploadedAt: new Date(),
      downloads: 0,
    });

    sendSuccess(res, item, 'File uploaded successfully', 201);
  });

  downloadFile = catchAsync(async (req: AuthRequest, res: Response) => {
    const item = await LibraryItem.findById(req.params.id);
    if (!item) {
      throw new NotFoundError('Library item not found');
    }

    // Increment download count
    await LibraryItem.findByIdAndUpdate(req.params.id, { $inc: { downloads: 1 } });

    const filePath = path.join(__dirname, '../../', item.fileUrl);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      throw new NotFoundError('File not found on server');
    }

    // Set headers for download
    res.setHeader('Content-Disposition', `attachment; filename="${item.title}.pdf"`);
    res.setHeader('Content-Type', 'application/pdf');
    
    // Stream file
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  });
}

export default new LibraryController();
