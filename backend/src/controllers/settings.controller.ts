import { Response } from 'express';
import { AuthRequest } from '../types';
import Settings from '../models/Settings.model';
import catchAsync from '../utils/catchAsync';
import { sendSuccess } from '../utils/response';

class SettingsController {
  getSettings = catchAsync(async (_req: AuthRequest, res: Response) => {
    const settings = await (Settings as any).getSettings();
    sendSuccess(res, settings, 'Settings retrieved successfully');
  });

  getPublicSettings = catchAsync(async (_req: AuthRequest, res: Response) => {
    const settings = await (Settings as any).getSettings();
    
    // Return only public fields including granular controls
    const publicSettings = {
      admissionsOpen: settings.admissionsOpen,
      admissionMessage: settings.admissionMessage,
      academicYear: settings.academicYear,
      admissionStartDate: settings.admissionStartDate,
      admissionEndDate: settings.admissionEndDate,
      closedClasses: settings.closedClasses || [],
      closedStreams: settings.closedStreams || [],
      classCapacity: settings.classCapacity || [],
    };
    
    sendSuccess(res, publicSettings, 'Public settings retrieved successfully');
  });

  updateSettings = catchAsync(async (req: AuthRequest, res: Response) => {
    const settings = await (Settings as any).getSettings();
    
    // Update fields
    if (req.body.admissionsOpen !== undefined) {
      settings.admissionsOpen = req.body.admissionsOpen;
    }
    if (req.body.academicYear !== undefined) {
      settings.academicYear = req.body.academicYear;
    }
    if (req.body.admissionStartDate !== undefined) {
      settings.admissionStartDate = req.body.admissionStartDate;
    }
    if (req.body.admissionEndDate !== undefined) {
      settings.admissionEndDate = req.body.admissionEndDate;
    }
    if (req.body.admissionMessage !== undefined) {
      settings.admissionMessage = req.body.admissionMessage;
    }
    
    // Update granular controls
    if (req.body.closedClasses !== undefined) {
      settings.closedClasses = req.body.closedClasses;
    }
    if (req.body.closedStreams !== undefined) {
      settings.closedStreams = req.body.closedStreams;
    }
    if (req.body.classCapacity !== undefined) {
      settings.classCapacity = req.body.classCapacity;
    }
    
    settings.updatedBy = req.user?.email || 'Admin';
    await settings.save();
    
    sendSuccess(res, settings, 'Settings updated successfully');
  });
}

export default new SettingsController();
