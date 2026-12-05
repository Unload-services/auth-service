import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient, UserRole, AccountStatus, AdminLevel } from '@prisma/client';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@unload.services').trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMeAdmin!123';
  const adminName = process.env.SEED_ADMIN_NAME || 'Super Admin';
  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS || 12);

  const passwordHash = await bcrypt.hash(adminPassword, saltRounds);

  const existingAdmin = await prisma.user.findUnique({
    where: {
      email_role: {
        email: adminEmail,
        role: UserRole.ADMIN,
      },
    },
    include: { adminProfile: true },
  });

  if (existingAdmin) {
    console.log(`Super admin already exists: ${existingAdmin.email} (${existingAdmin.id})`);
    return;
  }

  const admin = await prisma.user.create({
    data: {
      email: adminEmail,
      passwordHash,
      role: UserRole.ADMIN,
      status: AccountStatus.ACTIVE,
      isEmailVerified: true,
      adminProfile: {
        create: {
          fullName: adminName,
          department: 'Platform Administration',
          adminLevel: AdminLevel.SUPER_ADMIN,
          permissions: ['*'],
        },
      },
    },
    include: {
      adminProfile: true,
    },
  });

  console.log(`Seeded SUPER_ADMIN for unload.services: ${admin.email} (id: ${admin.id})`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
