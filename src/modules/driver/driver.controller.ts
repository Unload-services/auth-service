import { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import { getDriverProfile, setDriverAvailability, updateDriverProfile } from './driver.service';

export async function getDriverProfileHandler(req: Request, res: Response): Promise<void> {
  const user = await getDriverProfile(req.user!.id);
  sendSuccess(res, { user }, 'Driver profile fetched successfully');
}

export async function updateDriverProfileHandler(req: Request, res: Response): Promise<void> {
  const user = await updateDriverProfile(req.user!.id, req.body);
  sendSuccess(res, { user }, 'Driver profile updated successfully');
}

export async function updateDriverAvailabilityHandler(req: Request, res: Response): Promise<void> {
  const user = await setDriverAvailability(req.user!.id, req.body.isAvailable);
  sendSuccess(
    res,
    { user },
    `Driver availability set to ${req.body.isAvailable ? 'available' : 'offline'}`,
  );
}
