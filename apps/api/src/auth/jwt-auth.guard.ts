import { ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AuthenticatedRequest } from "./auth.types";

@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const authenticated = await super.canActivate(context);
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const isAllowedDuringPasswordChange =
      request.path.endsWith("/auth/me") || request.path.endsWith("/auth/change-password");
    if (request.user.mustChangePassword && !isAllowedDuringPasswordChange) {
      throw new ForbiddenException("Change your password before continuing");
    }
    return Boolean(authenticated);
  }
}
