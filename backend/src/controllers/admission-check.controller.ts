import { Request, Response } from 'express';
import Settings from '../models/Settings.model';
import Admission from '../models/Admission.model';
import catchAsync from '../utils/catchAsync';
import { sendSuccess } from '../utils/response';

class AdmissionCheckController {
  // Check if a specific class/stream combination is available for admission
  checkAvailability = catchAsync(async (req: Request, res: Response) => {
    const { class: className, stream } = req.query;
    
    const settings = await (Settings as any).getSettings();
    
    // Check if admissions are globally closed
    if (!settings.admissionsOpen) {
      return sendSuccess(res, {
        available: false,
        reason: 'global_closed',
        message: settings.admissionMessage || 'Admissions are currently closed.',
      });
    }
    
    // Check if the specific class is closed
    if (settings.closedClasses && settings.closedClasses.includes(className)) {
      return sendSuccess(res, {
        available: false,
        reason: 'class_closed',
        message: `Admissions for Class ${className} are currently closed.`,
      });
    }
    
    // Check if the specific stream for this class is closed
    if (stream && settings.closedStreams) {
      const closedStream = settings.closedStreams.find(
        (cs: any) => cs.class === className && cs.streams.includes(stream)
      );
      if (closedStream) {
        return sendSuccess(res, {
          available: false,
          reason: 'stream_closed',
          message: `${stream} stream for Class ${className} is currently closed.`,
        });
      }
    }
    
    // Check capacity limits
    if (settings.classCapacity) {
      const classInfo = settings.classCapacity.find((cc: any) => cc.class === className);
      if (classInfo) {
        // Count current admissions for this class
        const currentCount = await Admission.countDocuments({
          applyingForClass: className,
          status: { $in: ['pending', 'accepted'] },
        });
        
        if (currentCount >= classInfo.capacity) {
          return sendSuccess(res, {
            available: false,
            reason: 'seats_full',
            message: `All seats for Class ${className} are full. Capacity: ${classInfo.capacity}`,
          });
        }
        
        return sendSuccess(res, {
          available: true,
          capacity: classInfo.capacity,
          currentCount,
          availableSeats: classInfo.capacity - currentCount,
        });
      }
    }
    
    // If all checks pass, admission is available
    return sendSuccess(res, {
      available: true,
      message: 'Admissions are open for this class.',
    });
  });
}

export default new AdmissionCheckController();
