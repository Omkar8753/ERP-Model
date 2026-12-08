import { ForbiddenException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { PrismaService } from "../prisma/prisma.service";
import { PermissionsGuard } from "./permissions.guard";

function createContext(companyId: string) {
  const request = {
    user: { sub: "user-1" },
    headers: { "x-company-id": companyId }
  };
  const context = {
    getHandler: jest.fn(),
    getClass: jest.fn(),
    switchToHttp: () => ({ getRequest: () => request })
  };
  return { context, request };
}

describe("PermissionsGuard", () => {
  it("loads only the requested company assignment plus global roles", async () => {
    const prisma = {
      userRole: {
        findMany: jest.fn().mockResolvedValue([
          {
            role: {
              rolePermissions: [{ permission: { key: "company.read" } }]
            }
          }
        ])
      }
    };
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(["company.read"])
    };
    const guard = new PermissionsGuard(
      reflector as unknown as Reflector,
      prisma as unknown as PrismaService
    );
    const companyId = "11111111-1111-4111-8111-111111111111";
    const { context, request } = createContext(companyId);

    await expect(guard.canActivate(context as never)).resolves.toBe(true);
    expect(prisma.userRole.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId: "user-1",
          OR: [{ companyId }, { companyId: null }]
        }
      })
    );
    expect(request).toHaveProperty("companyId", companyId);
  });

  it("denies permission assignments from a different company", async () => {
    const prisma = { userRole: { findMany: jest.fn().mockResolvedValue([]) } };
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(["company.read"])
    };
    const guard = new PermissionsGuard(
      reflector as unknown as Reflector,
      prisma as unknown as PrismaService
    );
    const { context } = createContext("22222222-2222-4222-8222-222222222222");

    await expect(guard.canActivate(context as never)).rejects.toBeInstanceOf(ForbiddenException);
  });
});
