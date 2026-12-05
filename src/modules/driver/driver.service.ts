import { DriverVerificationStatus } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { NotFoundError } from '../../utils/errors';
import { sanitizeUser } from '../auth/auth.service';
import { UpdateDriverProfileInput } from './driver.schema';

export async function getDriverProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      customerProfile: true,
      driverProfile: true,
      adminProfile: true,
    },
  });

  if (!user || !user.driverProfile) {
    throw new NotFoundError('Driver profile not found', 'DRIVER_PROFILE_NOT_FOUND');
  }

  return sanitizeUser(user);
}

export async function updateDriverProfile(userId: string, input: UpdateDriverProfileInput) {
  const { phone, ...profileFields } = input;

  const requiresReverification = Boolean(
    input.licenseNumber ||
      input.licenseExpiry ||
      input.vehicleType ||
      input.vehiclePlateNumber,
  );

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(phone !== undefined ? { phone } : {}),
      driverProfile: {
        update: {
          ...profileFields,
          ...(requiresReverification
            ? {
                verificationStatus: DriverVerificationStatus.UNDER_REVIEW,
                isAvailable: false,
                verifiedAt: null,
                verifiedByAdminId: null,
              }
            : {}),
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

export async function setDriverAvailability(userId: string, isAvailable: boolean) {
  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      driverProfile: {
        update: {
          isAvailable,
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
