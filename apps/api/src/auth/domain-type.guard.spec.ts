import { ForbiddenException, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { PrismaService } from "../prisma/prisma.service";
import { DomainTypeGuard } from "./domain-type.guard";

function createContext(companyId?: string) {
  const request = {
    user: companyId ? { sub: "user-1", companyId } : undefined
  };
  const context = {
    getHandler: jest.fn(),
    getClass: jest.fn(),
    switchToHttp: () => ({ getRequest: () => request })
  };
  return { context, request };
}

describe("DomainTypeGuard", () => {
  const companyId = "11111111-1111-4111-8111-111111111111";

  function createGuard(domainType: string | null) {
    const prisma = {
      company: {
        findFirst: jest.fn().mockResolvedValue(
          domainType ? { domainType } : null
        )
      }
    };
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(["QUICK_COMMERCE_QC"])
    };
    return {
      guard: new DomainTypeGuard(
        reflector as unknown as Reflector,
        prisma as unknown as PrismaService
      ),
      prisma
    };
  }

  it("allows only an active company in the authenticated tenant's domain", async () => {
    const { guard, prisma } = createGuard("QUICK_COMMERCE_QC");
    const { context, request } = createContext(companyId);

    await expect(guard.canActivate(context as never)).resolves.toBe(true);
    expect(prisma.company.findFirst).toHaveBeenCalledWith({
      where: {
        id: companyId,
        isActive: true,
        userRoles: { some: { userId: "user-1", companyId } }
      },
      select: { domainType: true }
    });
    expect(request).toHaveProperty("companyId", companyId);
  });

  it("rejects a tenant from another domain", async () => {
    const { guard } = createGuard("BANKING");
    const { context } = createContext(companyId);

    await expect(guard.canActivate(context as never)).rejects.toBeInstanceOf(ForbiddenException);
  });

  it("rejects a request without a verified company session", async () => {
    const { guard } = createGuard("QUICK_COMMERCE_QC");
    const { context } = createContext();

    await expect(guard.canActivate(context as never)).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
