import { PrismaService } from "../prisma/prisma.service";
import { TenantBrandingController } from "./tenant-branding.controller";

describe("TenantBrandingController", () => {
  const prismaMock = {
    company: {
      findFirst: jest.fn()
    }
  };
  const controller = new TenantBrandingController(prismaMock as unknown as PrismaService);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("uses the canonical asset for a seeded tenant even when its stored logo is stale", async () => {
    prismaMock.company.findFirst.mockResolvedValue({
      slug: "xpressbees",
      logoUrl: "/brands/Xpress-Bees-Logo.png"
    });

    await expect(controller.branding("xpressbees")).resolves.toMatchObject({
      slug: "xpressbees",
      logoUrl: "/brands/Xpress-Bees-BlackX-Logo.png"
    });
  });

  it("preserves configured branding for unlisted tenants", async () => {
    prismaMock.company.findFirst.mockResolvedValue({
      slug: "future-logistics",
      logoUrl: "/brands/future-logistics.png"
    });

    await expect(controller.branding("future-logistics")).resolves.toMatchObject({
      slug: "future-logistics",
      logoUrl: "/brands/future-logistics.png"
    });
  });
});
