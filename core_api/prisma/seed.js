const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@hellobaby.com';
  const passwordHash = await bcrypt.hash('admin123', 12);

  const superAdmin = await prisma.user.upsert({
    where: { email },
    update: {
      role: 'SUPER_ADMIN',
    },
    create: {
      email,
      passwordHash,
      role: 'SUPER_ADMIN',
      authProvider: 'LOCAL',
      adminProfile: {
        create: {
          fullName: 'Super Admin',
        },
      },
    },
    include: { adminProfile: true },
  });

  if (!superAdmin.adminProfile) {
    await prisma.adminProfile.create({
      data: {
        userId: superAdmin.id,
        fullName: 'Super Admin',
      },
    });
  }

  console.log(`Super Admin ready: ${superAdmin.email} (${superAdmin.role})`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
