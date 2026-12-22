import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { PrismaService } from "../prisma/prisma.service";
import { AccessClaims } from "./auth.types";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService, private readonly prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: { cookies?: Record<string, string> }) => request?.cookies?.access_token ?? null
      ]),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>("JWT_ACCESS_SECRET")
    });
  }

  async validate(payload: AccessClaims): Promise<AccessClaims> {
    if (!payload.companyId) {
      throw new UnauthorizedException("Session is no longer valid");
    }

    const [user, company, memberships] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: { id: true, isActive: true, mustChangePassword: true }
      }),
      this.prisma.company.findUnique({
        where: { id: payload.companyId },
        select: { id: true, isActive: true }
      }),
      this.prisma.userRole.findMany({
        where: { userId: payload.sub, companyId: payload.companyId },
        select: { role: { select: { companyId: true } } }
      })
    ]);
    const isMember = memberships.some(
      ({ role }) => role.companyId === null || role.companyId === payload.companyId
    );
    if (!user?.isActive || !company?.isActive || !isMember) {
      throw new UnauthorizedException("Session is no longer valid");
    }

    return {
      sub: user.id,
      companyId: company.id,
      mustChangePassword: user.mustChangePassword
    };
  }
}
