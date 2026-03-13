import { Response } from 'express';
import { AuthRequest } from '../types';
import Contact from '../models/Contact.model';
import notificationService from '../services/notification.service';
import catchAsync from '../utils/catchAsync';
import { sendSuccess, sendPaginatedResponse } from '../utils/response';
import { getPaginationParams, getSkipValue } from '../utils/pagination';
import { NotFoundError } from '../types';

class ContactController {
  // Public route - Submit contact form
  submitContact = catchAsync(async (req: AuthRequest, res: Response) => {
    const contact = await Contact.create(req.body);
    
    // Notify all admins about new contact message
    await notificationService.notifyNewContactMessage(
      contact.name,
      contact.subject
    );
    
    sendSuccess(res, contact, 'Your message has been sent successfully. We will get back to you soon.', 201);
  });

  // Admin routes - Get all contacts
  getAllContacts = catchAsync(async (req: AuthRequest, res: Response) => {
    const { page, limit } = getPaginationParams(req.query);
    const skip = getSkipValue(page, limit);

    const filter: any = {};
    if (req.query.status) filter.status = req.query.status;

    const contacts = await Contact.find(filter)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
    const total = await Contact.countDocuments(filter);

    sendPaginatedResponse(res, contacts, page, limit, total, 'Contacts retrieved successfully');
  });

  // Get contact by ID
  getContactById = catchAsync(async (req: AuthRequest, res: Response) => {
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      throw new NotFoundError('Contact not found');
    }
    
    // Mark as read if it's new
    if (contact.status === 'new') {
      contact.status = 'read';
      await contact.save();
    }
    
    sendSuccess(res, contact, 'Contact retrieved successfully');
  });

  // Update contact status/response
  updateContact = catchAsync(async (req: AuthRequest, res: Response) => {
    const { status, response } = req.body;
    const updateData: any = {};

    if (status) updateData.status = status;
    if (response !== undefined) {
      updateData.response = response;
      updateData.respondedBy = req.user?.email || 'Admin';
      updateData.respondedAt = new Date();
    }

    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!contact) {
      throw new NotFoundError('Contact not found');
    }

    sendSuccess(res, contact, 'Contact updated successfully');
  });

  // Delete contact
  deleteContact = catchAsync(async (req: AuthRequest, res: Response) => {
    const contact = await Contact.findByIdAndDelete(req.params.id);
    if (!contact) {
      throw new NotFoundError('Contact not found');
    }
    sendSuccess(res, null, 'Contact deleted successfully');
  });

  // Get contact statistics
  getContactStats = catchAsync(async (_req: AuthRequest, res: Response) => {
    const stats = await Contact.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const total = await Contact.countDocuments();
    
    const formattedStats = {
      total,
      byStatus: {
        new: 0,
        read: 0,
        responded: 0,
        archived: 0,
      },
    };

    stats.forEach((stat) => {
      formattedStats.byStatus[stat._id as keyof typeof formattedStats.byStatus] = stat.count;
    });

    sendSuccess(res, formattedStats, 'Contact statistics retrieved successfully');
  });
}

export default new ContactController();
