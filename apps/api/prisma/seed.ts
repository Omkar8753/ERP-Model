import { PrismaClient } from "@prisma/client";
import { compare, hash } from "bcryptjs";
import {
  COMPANY_DOMAIN_TYPES,
  getSeededCompanyBrandAsset,
  type CompanyDomainType
} from "@erp/types";

const prisma = new PrismaClient();

interface SeedCompany {
  name: string;
  slug: string;
  domainType: CompanyDomainType;
  email: string;
  password: string;
  logoUrl?: string | null;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  portalTitle?: string;
  tagline?: string | null;
}

function isCompanyDomainType(value: unknown): value is CompanyDomainType {
  return COMPANY_DOMAIN_TYPES.some((domainType) => domainType === value);
}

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
  "audit.export",
  "qc.orders.read",
  "qc.orders.create",
  "qc.orders.update",
  "qc.pickers.read",
  "qc.pickers.create",
  "qc.pickers.update",
  "qc.cash.read",
  "qc.cash.create",
  "qc.cash.update"
];

function readCompanies(): SeedCompany[] {
  const raw = process.env.SEED_COMPANIES_JSON;
  if (!raw) {
    throw new Error("Set SEED_COMPANIES_JSON to a JSON array of four company administrators.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("SEED_COMPANIES_JSON must contain valid JSON.");
  }
  if (!Array.isArray(parsed) || parsed.length !== 4) {
    throw new Error("SEED_COMPANIES_JSON must contain exactly four companies.");
  }

  const companies = parsed.map((entry, index): SeedCompany => {
    if (!entry || typeof entry !== "object") {
      throw new Error(`SEED_COMPANIES_JSON entry ${index + 1} must be an object.`);
    }

    const company = entry as Record<string, unknown>;
    if (
      typeof company.name !== "string" ||
      typeof company.slug !== "string" ||
      !isCompanyDomainType(company.domainType) ||
      typeof company.email !== "string" ||
      typeof company.password !== "string"
    ) {
      throw new Error(`SEED_COMPANIES_JSON entry ${index + 1} needs name, slug, domainType, email, and password strings.`);
    }

    const name = company.name.trim();
    const slug = company.slug.trim();
    const email = company.email.trim().toLowerCase();
    if (!name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw new Error(`SEED_COMPANIES_JSON entry ${index + 1} has an invalid name or slug.`);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error(`SEED_COMPANIES_JSON entry ${index + 1} has an invalid email.`);
    }
    if (company.password.length < 12) {
      throw new Error(`SEED_COMPANIES_JSON entry ${index + 1} password must contain at least 12 characters.`);
    }

    const optionalString = (key: string): string | null | undefined => {
      const value = company[key];
      if (value === undefined || value === null) return value;
      if (typeof value !== "string") {
        throw new Error(`SEED_COMPANIES_JSON entry ${index + 1} field ${key} must be a string.`);
      }
      return value.trim();
    };

    return {
      name,
      slug,
      domainType: company.domainType,
      email,
      password: company.password,
      logoUrl: optionalString("logoUrl"),
      primaryColor: optionalString("primaryColor") ?? undefined,
      secondaryColor: optionalString("secondaryColor") ?? undefined,
      accentColor: optionalString("accentColor") ?? undefined,
      portalTitle: optionalString("portalTitle") ?? undefined,
      tagline: optionalString("tagline")
    };
  });

  if (new Set(companies.map(({ slug }) => slug)).size !== companies.length) {
    throw new Error("Each seeded company must have a distinct slug.");
  }
  if (new Set(companies.map(({ email }) => email)).size !== companies.length) {
    throw new Error("Each seeded company must have a distinct administrator email.");
  }
  return companies;
}

async function seed(): Promise<void> {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("The development seed is disabled unless NODE_ENV=development.");
  }

  const companies = readCompanies();
  const passwordHashes = await Promise.all(companies.map(({ password }) => hash(password, 12)));
  const permissions = await Promise.all(
    permissionKeys.map((key) =>
      prisma.permission.upsert({
        where: { key },
        create: { key, description: `${key.split(".")[1]} ${key.split(".")[0]}` },
        update: {}
      })
    )
  );

  for (const [index, companyInput] of companies.entries()) {
    const logoUrl =
      getSeededCompanyBrandAsset(companyInput.slug)?.logoUrl ?? companyInput.logoUrl;
    await prisma.$transaction(async (transaction) => {
      const company = await transaction.company.upsert({
        where: { slug: companyInput.slug },
        create: {
          name: companyInput.name,
          slug: companyInput.slug,
          domainType: companyInput.domainType,
          logoUrl,
          primaryColor: companyInput.primaryColor,
          secondaryColor: companyInput.secondaryColor,
          accentColor: companyInput.accentColor,
          portalTitle: companyInput.portalTitle,
          tagline: companyInput.tagline
        },
        update: {
          name: companyInput.name,
          domainType: companyInput.domainType,
          logoUrl,
          primaryColor: companyInput.primaryColor,
          secondaryColor: companyInput.secondaryColor,
          accentColor: companyInput.accentColor,
          portalTitle: companyInput.portalTitle,
          tagline: companyInput.tagline,
          isActive: true
        }
      });
      const role = await transaction.role.upsert({
        where: { companyId_name: { companyId: company.id, name: "Super Admin" } },
        create: {
          companyId: company.id,
          name: "Super Admin",
          description: `${company.name} company administrator`,
          isSystem: true
        },
        update: {
          description: `${company.name} company administrator`,
          isSystem: true
        }
      });
      const existingUser = await transaction.user.findUnique({
        where: { email: companyInput.email },
        select: { id: true, passwordHash: true }
      });
      const passwordChanged =
        existingUser !== null &&
        !(await compare(companyInput.password, existingUser.passwordHash));
      const user = await transaction.user.upsert({
        where: { email: companyInput.email },
        create: {
          email: companyInput.email,
          passwordHash: passwordHashes[index],
          displayName: `${company.name} Administrator`,
          mustChangePassword: true
        },
        update: {
          displayName: `${company.name} Administrator`,
          ...(passwordChanged ? {
            passwordHash: passwordHashes[index],
            mustChangePassword: true
          } : {}),
          failedLoginAttempts: 0,
          lockedUntil: null
        }
      });

      if (passwordChanged) {
        await transaction.refreshToken.deleteMany({ where: { userId: user.id } });
      }

      await transaction.rolePermission.createMany({
        data: permissions.map((permission) => ({ roleId: role.id, permissionId: permission.id })),
        skipDuplicates: true
      });
      await transaction.userRole.upsert({
        where: {
          userId_roleId_companyId: {
            userId: user.id,
            roleId: role.id,
            companyId: company.id
          }
        },
        create: { userId: user.id, roleId: role.id, companyId: company.id },
        update: {}
      });

      if (!existingUser) {
        await transaction.auditLog.create({
          data: {
            companyId: company.id,
            actorId: user.id,
            action: "seed.created",
            entityType: "Company",
            entityId: company.id
          }
        });
      }
    });
    console.info(`Development administrator provisioned for ${companyInput.slug}: ${companyInput.email}`);
  }
}

seed()
  .catch((error: unknown) => {
    console.error("Development seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
