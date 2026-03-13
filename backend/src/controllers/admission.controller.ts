import { Response } from 'express';
import { AuthRequest } from '../types';
import Admission from '../models/Admission.model';
import catchAsync from '../utils/catchAsync';
import { sendSuccess, sendPaginatedResponse } from '../utils/response';
import { getPaginationParams, getSkipValue } from '../utils/pagination';
import { NotFoundError } from '../types';
import emailService from '../services/email.service';
import logger from '../utils/logger';

class AdmissionController {
  getAllAdmissions = catchAsync(async (req: AuthRequest, res: Response) => {
    const { page, limit } = getPaginationParams(req.query);
    const skip = getSkipValue(page, limit);

    const filter: any = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.applyingForClass) filter.applyingForClass = req.query.applyingForClass;

    const admissions = await Admission.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 });
    const total = await Admission.countDocuments(filter);

    sendPaginatedResponse(res, admissions, page, limit, total, 'Admissions retrieved successfully');
  });

  getAdmissionById = catchAsync(async (req: AuthRequest, res: Response) => {
    const admission = await Admission.findById(req.params.id);
    if (!admission) {
      throw new NotFoundError('Admission application not found');
    }
    console.log(admission)
    sendSuccess(res, admission, 'Admission retrieved successfully');
  });

  createAdmission = catchAsync(async (req: AuthRequest, res: Response) => {
    // Create admission application
    const admission = await Admission.create(req.body);

    // Generate application reference number
    const applicationId = `SMS-${new Date().getFullYear()}-${admission._id.toString().slice(-8).toUpperCase()}`;

    // Send confirmation email to applicant
    try {
      await emailService.sendAdmissionReceivedEmail({
        applicantName: admission.applicantName,
        email: admission.email,
        applyingForClass: admission.applyingForClass,
        stream: admission.stream,
        applicationId,
      });

      logger.info(`Admission confirmation email sent to ${admission.email}`);
    } catch (emailError) {
      logger.error('Failed to send admission confirmation email:', emailError);
      // Don't fail the request if email fails
    }

    // Send notification to admin
    try {
      await emailService.sendAdminNotificationEmail({
        applicantName: admission.applicantName,
        applyingForClass: admission.applyingForClass,
        applicationId,
        email: admission.email,
        phone: admission.phone,
      });

      logger.info('Admin notification email sent for new admission');
    } catch (emailError) {
      logger.error('Failed to send admin notification email:', emailError);
      // Don't fail the request if email fails
    }

    sendSuccess(res, admission, 'Admission application submitted successfully! Check your email for confirmation.', 201);
  });

  updateAdmission = catchAsync(async (req: AuthRequest, res: Response) => {
    const previousAdmission = await Admission.findById(req.params.id);
    if (!previousAdmission) {
      throw new NotFoundError('Admission application not found');
    }

    const updateData = { ...req.body };
    const previousStatus = previousAdmission.status;
    const newStatus = req.body.status;

    // If status is being updated, add review metadata
    if (newStatus && newStatus !== 'pending' && newStatus !== previousStatus) {
      updateData.reviewedAt = new Date();
      updateData.reviewedBy = req.user?.email || 'Admin';
    }

    const admission = await Admission.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!admission) {
      throw new NotFoundError('Admission application not found');
    }

    // Send email notification if status changed
    if (newStatus && newStatus !== previousStatus) {
      const applicationId = `SMS-${new Date().getFullYear()}-${admission._id.toString().slice(-8).toUpperCase()}`;

      try {
        if (newStatus === 'accepted') {
          await emailService.sendAdmissionAcceptedEmail({
            applicantName: admission.applicantName,
            email: admission.email,
            applyingForClass: admission.applyingForClass,
            stream: admission.stream,
            applicationId,
            remarks: admission.remarks,
          });
          logger.info(`Admission acceptance email sent to ${admission.email}`);
        } else if (newStatus === 'rejected') {
          await emailService.sendAdmissionRejectedEmail({
            applicantName: admission.applicantName,
            email: admission.email,
            applyingForClass: admission.applyingForClass,
            stream: admission.stream,
            applicationId,
            remarks: admission.remarks,
          });
          logger.info(`Admission rejection email sent to ${admission.email}`);
        }
      } catch (emailError) {
        logger.error('Failed to send status update email:', emailError);
        // Don't fail the request if email fails
      }
    }

    sendSuccess(res, admission, 'Admission updated successfully');
  });

  deleteAdmission = catchAsync(async (req: AuthRequest, res: Response) => {
    const admission = await Admission.findByIdAndDelete(req.params.id);
    if (!admission) {
      throw new NotFoundError('Admission application not found');
    }
    sendSuccess(res, null, 'Admission deleted successfully');
  });
}

export default new AdmissionController();
