import { PrismaClient } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const adminPassword = await bcrypt.hash("Admin1234", 10);
  const staffPassword = await bcrypt.hash("Staff1234", 10);

  await prisma.user.upsert({
    where: { email: "admin@hoffee.com" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@hoffee.com",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  await prisma.user.upsert({
    where: { email: "staff@hoffee.com" },
    update: {},
    create: {
      name: "Staff",
      email: "staff@hoffee.com",
      password: staffPassword,
      role: "STAFF",
    },
  });

  console.log("Seeded: admin@hoffee.com (ADMIN), staff@hoffee.com (STAFF)");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
