import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { PrismaService } from "../prisma/prisma.service";
import { AuthenticatedRequest } from "./auth.types";
import { REQUIRED_PERMISSIONS } from "./permissions.decorator";
import { isUUID } from "class-validator";

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<string[]>(REQUIRED_PERMISSIONS, [
      context.getHandler(),
      context.getClass()
    ]);
    if (!required?.length) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!request.user?.sub) {
      throw new UnauthorizedException();
    }
    const companyIdHeader = request.headers["x-company-id"];
    if (Array.isArray(companyIdHeader)) {
      throw new BadRequestException("Provide one company context");
    }
    const companyId = companyIdHeader;
    if (companyId && !isUUID(companyId)) {
      throw new BadRequestException("Company context must be a UUID");
    }

    const assignments = await this.prisma.userRole.findMany({
      where: {
        userId: request.user.sub,
        OR: companyId ? [{ companyId }, { companyId: null }] : [{ companyId: null }]
      },
      select: {
        role: {
          select: {
            rolePermissions: {
              select: { permission: { select: { key: true } } }
            }
          }
        }
      }
    });
    const granted = new Set(
      assignments.flatMap((assignment) =>
        assignment.role.rolePermissions.map((entry) => entry.permission.key)
      )
    );
    if (!required.every((permission) => granted.has(permission))) {
      throw new ForbiddenException("Insufficient permissions");
    }
    request.companyId = companyId;
    return true;
  }
}
