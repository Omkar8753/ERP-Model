import { Controller, Get, NotFoundException, Param } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { resolveCompanyLogoUrl } from "@erp/types";
import { PrismaService } from "../prisma/prisma.service";

@ApiTags("tenants")
@Controller("tenants")
export class TenantBrandingController {
  constructor(private readonly prisma: PrismaService) {}

  @Get(":slug/branding")
  @ApiOperation({ summary: "Read public tenant branding and workspace domain" })
  async branding(@Param("slug") slug: string) {
    const company = await this.prisma.company.findFirst({
      where: { slug, isActive: true },
      select: {
        id: true,
        slug: true,
        name: true,
        domainType: true,
        logoUrl: true,
        primaryColor: true,
        secondaryColor: true,
        accentColor: true,
        portalTitle: true,
        tagline: true
      }
    });
    if (!company) throw new NotFoundException("Tenant was not found");
    return {
      ...company,
      logoUrl: resolveCompanyLogoUrl(company.slug, company.logoUrl)
    };
  }
}
