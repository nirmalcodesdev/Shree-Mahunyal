import { Response } from 'express';
import { AuthRequest } from '../types';
import Event from '../models/Event.model';
import catchAsync from '../utils/catchAsync';
import { sendSuccess, sendPaginatedResponse } from '../utils/response';
import { getPaginationParams, getSkipValue } from '../utils/pagination';
import { NotFoundError } from '../types';

class EventController {
  getAllEvents = catchAsync(async (req: AuthRequest, res: Response) => {
    const { page, limit } = getPaginationParams(req.query);
    const skip = getSkipValue(page, limit);

    const filter: any = {};
    if (req.query.type) filter.type = req.query.type;

    const events = await Event.find(filter).skip(skip).limit(limit).sort({ date: 1 });
    const total = await Event.countDocuments(filter);

    sendPaginatedResponse(res, events, page, limit, total, 'Events retrieved successfully');
  });

  getEventById = catchAsync(async (req: AuthRequest, res: Response) => {
    const event = await Event.findById(req.params.id);
    if (!event) {
      throw new NotFoundError('Event not found');
    }
    sendSuccess(res, event, 'Event retrieved successfully');
  });

  createEvent = catchAsync(async (req: AuthRequest, res: Response) => {
    const event = await Event.create(req.body);
    sendSuccess(res, event, 'Event created successfully', 201);
  });

  updateEvent = catchAsync(async (req: AuthRequest, res: Response) => {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!event) {
      throw new NotFoundError('Event not found');
    }
    sendSuccess(res, event, 'Event updated successfully');
  });

  deleteEvent = catchAsync(async (req: AuthRequest, res: Response) => {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      throw new NotFoundError('Event not found');
    }
    sendSuccess(res, null, 'Event deleted successfully');
  });
}

export default new EventController();
