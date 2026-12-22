import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

const permissionKeys = [
  "company.create",
  "company.read",
  "company.update",
  "company.delete",
  "company.approve",
  "company.export",
  "company.manage",
  "branch.create",
  "branch.read",
  "branch.update",
  "branch.delete",
  "branch.approve",
  "branch.export",
  "branch.manage",
  "department.create",
  "department.read",
  "department.update",
  "department.delete",
  "department.approve",
  "department.export",
  "department.manage",
  "user.create",
  "user.read",
  "user.update",
  "user.delete",
  "user.approve",
  "user.export",
  "user.manage",
  "role.create",
  "role.read",
  "role.update",
  "role.delete",
  "role.approve",
  "role.export",
  "role.manage",
  "audit.read",
  "audit.export"
];

function slugifyCompanyName(name: string): string {
  const slug = name
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (!slug) throw new Error("SEED_COMPANY_NAME must contain letters or numbers.");
  return slug;
}

async function seed(): Promise<void> {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("The development seed is disabled unless NODE_ENV=development.");
  }

  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  const companyName = process.env.SEED_COMPANY_NAME?.trim();
  if (!email || !password || !companyName) {
    throw new Error("Set SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, and SEED_COMPANY_NAME in .env.");
  }
  if (password.length < 12) {
    throw new Error("SEED_ADMIN_PASSWORD must contain at least 12 characters.");
  }
  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) {
    throw new Error(`A user with ${email} already exists; the seed will not reset credentials.`);
  }

  const passwordHash = await hash(password, 12);
  await prisma.$transaction(async (transaction) => {
    const company = await transaction.company.create({
      data: { name: companyName, slug: slugifyCompanyName(companyName) }
    });
    const role = await transaction.role.create({
      data: {
        companyId: company.id,
        name: "Super Admin",
        description: "Development company administrator",
        isSystem: true
      }
    });
    const permissions = await Promise.all(
      permissionKeys.map((key) =>
        transaction.permission.upsert({
          where: { key },
          create: { key, description: `${key.split(".")[1]} ${key.split(".")[0]}` },
          update: {}
        })
      )
    );
    await transaction.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: role.id, permissionId: permission.id }))
    });
    const user = await transaction.user.create({
      data: {
        email,
        passwordHash,
        displayName: "Development Super Admin",
        mustChangePassword: true
      }
    });
    await transaction.userRole.create({
      data: { userId: user.id, roleId: role.id, companyId: company.id }
    });
    await transaction.auditLog.create({
      data: {
        companyId: company.id,
        actorId: user.id,
        action: "seed.created",
        entityType: "Company",
        entityId: company.id
      }
    });
  });
  console.info(`Development administrator created: ${email}`);
}

seed()
  .catch((error: unknown) => {
    console.error("Development seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
