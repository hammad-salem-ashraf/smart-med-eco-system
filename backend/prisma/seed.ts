import { PrismaClient } from '@prisma/client';
import { ROLES } from '../src/utils/roles';

const prisma = new PrismaClient();

async function main() {
  for (const [key, name] of Object.entries(ROLES)) {
    await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name, description: `${key} role` },
    });
  }
  console.log('Roles seeded');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
