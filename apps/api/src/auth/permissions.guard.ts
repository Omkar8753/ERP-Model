import {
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
    const companyId = request.user.companyId;
    if (!companyId) throw new UnauthorizedException("A verified company session is required");

    const assignments = await this.prisma.userRole.findMany({
      where: { userId: request.user.sub, companyId },
      select: {
        role: {
          select: {
            companyId: true,
            rolePermissions: {
              select: { permission: { select: { key: true } } }
            }
          }
        }
      }
    });
    const granted = new Set(
      assignments.flatMap((assignment) =>
        assignment.role.companyId === null || assignment.role.companyId === companyId
          ? assignment.role.rolePermissions.map((entry) => entry.permission.key)
          : []
      )
    );
    if (!required.every((permission) => granted.has(permission))) {
      throw new ForbiddenException("Insufficient permissions");
    }
    request.companyId = companyId;
    return true;
  }
}
