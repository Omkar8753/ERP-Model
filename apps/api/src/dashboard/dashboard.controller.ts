import { Controller, Get, UnauthorizedException, UseGuards } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { AuthenticatedRequest } from "../auth/auth.types";
import { CurrentRequest } from "../auth/current-request.decorator";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { PrismaService } from "../prisma/prisma.service";

@ApiTags("dashboard")
@Controller("dashboard")
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("summary")
  @ApiOperation({ summary: "Read company and branch counts for the active tenant session" })
  async summary(@CurrentRequest() request: AuthenticatedRequest) {
    const companyId = request.user.companyId;
    if (!companyId) throw new UnauthorizedException("A verified company session is required");

    const company = await this.prisma.company.findFirst({
      where: {
        id: companyId,
        isActive: true,
        userRoles: { some: { userId: request.user.sub, companyId } }
      },
      select: {
        id: true,
        name: true,
        _count: { select: { branches: true, userRoles: true } }
      },
    });
    if (!company) throw new UnauthorizedException("Company access is no longer available");

    return {
      companyCount: 1,
      branches: company._count.branches,
      roleAssignments: company._count.userRoles,
      companies: [{
        id: company.id,
        name: company.name,
        branches: company._count.branches,
        roleAssignments: company._count.userRoles
      }]
    };
  }
}
