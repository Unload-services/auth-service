import { prisma } from '../../config/prisma';
import { NotFoundError } from '../../utils/errors';
import { sanitizeUser } from '../auth/auth.service';
import { UpdateCustomerProfileInput } from './customer.schema';

export async function getCustomerProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      customerProfile: true,
      driverProfile: true,
      adminProfile: true,
    },
  });

  if (!user || !user.customerProfile) {
    throw new NotFoundError('Customer profile not found', 'CUSTOMER_PROFILE_NOT_FOUND');
  }

  return sanitizeUser(user);
}

export async function updateCustomerProfile(userId: string, input: UpdateCustomerProfileInput) {
  const { phone, ...profileFields } = input;

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(phone !== undefined ? { phone } : {}),
      customerProfile: {
        update: {
          ...profileFields,
        },
      },
    },
    include: {
      customerProfile: true,
      driverProfile: true,
      adminProfile: true,
    },
  });

  return sanitizeUser(updated);
}
