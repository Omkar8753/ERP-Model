import { Controller, Get, UseGuards } from "@nestjs/common";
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
  @ApiOperation({ summary: "Read real company and branch counts for the signed-in user" })
  async summary(@CurrentRequest() request: AuthenticatedRequest) {
    const hasGlobalAdminRole = await this.prisma.userRole.findFirst({
      where: {
        userId: request.user.sub,
        companyId: null,
        role: { name: "Super Admin", companyId: null }
      },
      select: { id: true }
    });

    const companies = await this.prisma.company.findMany({
      where: {
        isActive: true,
        ...(hasGlobalAdminRole
          ? {}
          : { userRoles: { some: { userId: request.user.sub, companyId: { not: null } } } })
      },
      select: {
        id: true,
        name: true,
        _count: { select: { branches: true, userRoles: true } }
      },
      orderBy: { name: "asc" }
    });
    const totals = companies.reduce(
      (result, company) => ({
        companies: result.companies + 1,
        branches: result.branches + company._count.branches,
        roleAssignments: result.roleAssignments + company._count.userRoles
      }),
      { companies: 0, branches: 0, roleAssignments: 0 }
    );

    return {
      companyCount: totals.companies,
      branches: totals.branches,
      roleAssignments: totals.roleAssignments,
      companies: companies.map((company) => ({
        id: company.id,
        name: company.name,
        branches: company._count.branches,
        roleAssignments: company._count.userRoles
      }))
    };
  }
}
