import { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import { getCustomerProfile, updateCustomerProfile } from './customer.service';

export async function getCustomerProfileHandler(req: Request, res: Response): Promise<void> {
  const user = await getCustomerProfile(req.user!.id);
  sendSuccess(res, { user }, 'Customer profile fetched successfully');
}

export async function updateCustomerProfileHandler(req: Request, res: Response): Promise<void> {
  const user = await updateCustomerProfile(req.user!.id, req.body);
  sendSuccess(res, { user }, 'Customer profile updated successfully');
}
