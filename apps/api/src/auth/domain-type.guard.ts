import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { CompanyDomainType } from "@erp/types";
import { PrismaService } from "../prisma/prisma.service";
import { AuthenticatedRequest } from "./auth.types";
import { REQUIRED_DOMAIN_TYPES } from "./domain-type.decorator";

@Injectable()
export class DomainTypeGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<CompanyDomainType[]>(
      REQUIRED_DOMAIN_TYPES,
      [context.getHandler(), context.getClass()]
    );
    if (!required?.length) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const { sub: userId, companyId } = request.user ?? {};
    if (!userId || !companyId) {
      throw new UnauthorizedException("A verified company session is required");
    }

    const company = await this.prisma.company.findFirst({
      where: {
        id: companyId,
        isActive: true,
        userRoles: { some: { userId, companyId } }
      },
      select: { domainType: true }
    });
    if (!company) throw new UnauthorizedException("Company access is no longer available");
    if (!required.includes(company.domainType)) {
      throw new ForbiddenException("This workspace is not available for the tenant domain");
    }
    request.companyId = companyId;
    return true;
  }
}
