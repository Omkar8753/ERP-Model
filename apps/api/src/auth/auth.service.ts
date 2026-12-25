import { Injectable, ServiceUnavailableException, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { compare, hash } from "bcryptjs";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { MailService } from "../mail/mail.service";
import { PrismaService } from "../prisma/prisma.service";
import type { CompanyDomainType } from "@erp/types";
import {
  PASSWORD_LOCK_DURATION_MS,
  PASSWORD_LOCK_THRESHOLD,
  REFRESH_TOKEN_TTL_MS
} from "./auth.constants";
import { TokenPair } from "./auth.types";

interface RefreshClaims {
  sub: string;
  companyId: string;
  jti: string;
  rememberMe?: boolean;
}

function getDurationMilliseconds(value: string): number {
  const match = /^([1-9]\d*)(s|m|h|d)$/.exec(value.trim());
  if (!match) {
    throw new Error("JWT_ACCESS_TTL must be a positive duration such as 15m");
  }

  const amount = Number(match[1]);
  const multiplier: Record<string, number> = {
    s: 1000,
    m: 60_000,
    h: 3_600_000,
    d: 86_400_000
  };
  const duration = amount * multiplier[match[2]];
  if (!Number.isSafeInteger(duration)) {
    throw new Error("JWT_ACCESS_TTL is outside the supported range");
  }
  return duration;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly mail: MailService
  ) {}

  async login(
    emailInput: string,
    password: string,
    companySlug: string,
    rememberMe: boolean
  ): Promise<{ userId: string; companyId: string; tokens: TokenPair; mustChangePassword: boolean }> {
    const email = emailInput.trim().toLowerCase();
    const company = await this.prisma.company.findUnique({
      where: { slug: companySlug },
      select: { id: true, isActive: true }
    });
    if (!company?.isActive) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const memberships = await this.prisma.userRole.findMany({
      where: { userId: user.id, companyId: company.id },
      select: { role: { select: { companyId: true } } }
    });
    const isMember = memberships.some(
      ({ role }) => role.companyId === null || role.companyId === company.id
    );
    if (!isMember) {
      throw new UnauthorizedException("Invalid email or password");
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new UnauthorizedException("Account is temporarily locked. Try again later.");
    }
    if (!(await compare(password, user.passwordHash))) {
      const attempts = await this.prisma.user.update({
        where: { id: user.id },
        data: { failedLoginAttempts: { increment: 1 } },
        select: { failedLoginAttempts: true }
      });
      if (attempts.failedLoginAttempts >= PASSWORD_LOCK_THRESHOLD) {
        await this.prisma.user.update({
          where: { id: user.id },
          data: { lockedUntil: new Date(Date.now() + PASSWORD_LOCK_DURATION_MS) }
        });
      }
      throw new UnauthorizedException("Invalid email or password");
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { failedLoginAttempts: 0, lockedUntil: null }
    });
    return {
      userId: user.id,
      companyId: company.id,
      tokens: await this.issueTokens(user.id, company.id, rememberMe),
      mustChangePassword: user.mustChangePassword
    };
  }

  async refresh(rawToken?: string): Promise<TokenPair> {
    if (!rawToken) throw new UnauthorizedException("Refresh session is missing");
    let claims: RefreshClaims;
    try {
      claims = await this.jwt.verifyAsync<RefreshClaims>(rawToken, {
        secret: this.config.getOrThrow<string>("JWT_REFRESH_SECRET")
      });
    } catch {
      throw new UnauthorizedException("Refresh session is invalid or expired");
    }

    const tokenHash = this.digest(rawToken);
    const existing = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: { select: { id: true, isActive: true } } }
    });
    if (
      !existing ||
      existing.userId !== claims.sub ||
      existing.id !== claims.jti ||
      !claims.companyId ||
      existing.expiresAt <= new Date() ||
      !existing.user.isActive
    ) {
      throw new UnauthorizedException("Refresh session is invalid or expired");
    }

    if (!(await this.hasActiveMembership(existing.userId, claims.companyId))) {
      throw new UnauthorizedException("Refresh session is invalid or expired");
    }

    const pair = await this.createTokenPair(
      existing.userId,
      claims.companyId,
      claims.rememberMe === true
    );
    await this.prisma.$transaction(async (transaction) => {
      const removed = await transaction.refreshToken.deleteMany({
        where: { id: existing.id, tokenHash }
      });
      if (removed.count !== 1) {
        throw new UnauthorizedException("Refresh session has already been used");
      }
      await transaction.refreshToken.create({
        data: {
          id: pair.refreshId,
          userId: existing.userId,
          tokenHash: this.digest(pair.refreshToken),
          expiresAt: new Date(Date.now() + pair.refreshMaxAge)
        }
      });
    });
    return pair;
  }

  async logout(rawToken?: string): Promise<void> {
    if (!rawToken) return;
    await this.prisma.refreshToken.deleteMany({ where: { tokenHash: this.digest(rawToken) } });
  }

  async currentUser(userId: string, companyId: string): Promise<{
    id: string;
    email: string;
    displayName: string;
    mustChangePassword: boolean;
    companyId: string;
    companySlug: string;
    companyName: string;
    domainType: CompanyDomainType;
    logoUrl: string | null;
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    portalTitle: string;
    tagline: string | null;
    roles: Array<{ name: string; companyId: string | null; companyName: string | null }>;
  }> {
    const [user, company] = await Promise.all([
      this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        displayName: true,
        mustChangePassword: true,
        isActive: true,
        userRoles: {
          where: { companyId },
          select: {
            companyId: true,
            role: { select: { name: true, companyId: true } }
          }
        }
      }
      }),
      this.prisma.company.findUnique({
        where: { id: companyId },
        select: {
          id: true,
          slug: true,
          name: true,
          isActive: true,
          domainType: true,
          logoUrl: true,
          primaryColor: true,
          secondaryColor: true,
          accentColor: true,
          portalTitle: true,
          tagline: true
        }
      })
    ]);
    const memberships = user?.userRoles.filter(
      ({ role }) => role.companyId === null || role.companyId === companyId
    ) ?? [];
    if (!user?.isActive || !company?.isActive || memberships.length === 0) {
      throw new UnauthorizedException("Session is no longer valid");
    }

    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      mustChangePassword: user.mustChangePassword,
      companyId: company.id,
      companySlug: company.slug,
      companyName: company.name,
      domainType: company.domainType,
      logoUrl: company.logoUrl,
      primaryColor: company.primaryColor,
      secondaryColor: company.secondaryColor,
      accentColor: company.accentColor,
      portalTitle: company.portalTitle,
      tagline: company.tagline,
      roles: memberships.map((assignment) => ({
        name: assignment.role.name,
        companyId,
        companyName: company.name
      }))
    };
  }

  async changePassword(userId: string, companyId: string, newPassword: string): Promise<TokenPair> {
    const passwordHash = await hash(newPassword, 12);
    await this.prisma.$transaction(async (transaction) => {
      await transaction.user.update({
        where: { id: userId },
        data: { passwordHash, mustChangePassword: false, failedLoginAttempts: 0, lockedUntil: null }
      });
      await transaction.refreshToken.deleteMany({ where: { userId } });
    });
    return this.issueTokens(userId, companyId, false);
  }

  async requestPasswordReset(emailInput: string): Promise<{ accepted: true }> {
    this.mail.assertConfigured();
    const email = emailInput.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true, isActive: true }
    });
    const rawToken = user?.isActive ? randomBytes(32).toString("base64url") : undefined;
    let resetId: string | undefined;

    if (user?.isActive && rawToken) {
      const reset = await this.prisma.$transaction(async (transaction) => {
        await transaction.passwordResetToken.deleteMany({ where: { userId: user.id } });
        return transaction.passwordResetToken.create({
          data: {
            userId: user.id,
            tokenHash: this.digest(rawToken),
            expiresAt: new Date(Date.now() + 30 * 60 * 1000)
          },
          select: { id: true }
        });
      });
      resetId = reset.id;
    }

    const resetUrl = rawToken
      ? `${this.config.getOrThrow<string>("WEB_ORIGIN")}/reset-password?token=${encodeURIComponent(rawToken)}`
      : undefined;
    if (!resetUrl) return { accepted: true };

    try {
      await this.mail.sendPasswordReset(email, resetUrl);
    } catch {
      if (resetId) {
        await this.prisma.passwordResetToken.deleteMany({ where: { id: resetId } });
      }
      throw new ServiceUnavailableException("Password recovery email could not be sent");
    }
    return { accepted: true };
  }

  async confirmPasswordReset(rawToken: string, newPassword: string): Promise<{ accepted: true }> {
    const tokenHash = this.digest(rawToken);
    const reset = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: { select: { id: true, isActive: true } } }
    });
    const now = new Date();
    if (!reset || reset.expiresAt <= now || !reset.user.isActive) {
      throw new UnauthorizedException("Password reset link is invalid or expired");
    }

    const passwordHash = await hash(newPassword, 12);
    await this.prisma.$transaction(async (transaction) => {
      const consumed = await transaction.passwordResetToken.deleteMany({
        where: { id: reset.id, expiresAt: { gt: now } }
      });
      if (consumed.count !== 1) {
        throw new UnauthorizedException("Password reset link is invalid or expired");
      }
      await transaction.user.update({
        where: { id: reset.userId },
        data: { passwordHash, mustChangePassword: false, failedLoginAttempts: 0, lockedUntil: null }
      });
      await transaction.refreshToken.deleteMany({ where: { userId: reset.userId } });
      await transaction.passwordResetToken.deleteMany({ where: { userId: reset.userId } });
      await transaction.auditLog.create({
        data: {
          actorId: reset.userId,
          action: "password.reset.completed",
          entityType: "User",
          entityId: reset.userId
        }
      });
    });
    return { accepted: true };
  }

  private async issueTokens(userId: string, companyId: string, rememberMe: boolean): Promise<TokenPair> {
    const pair = await this.createTokenPair(userId, companyId, rememberMe);
    await this.prisma.refreshToken.create({
      data: {
        id: pair.refreshId,
        userId,
        tokenHash: this.digest(pair.refreshToken),
        expiresAt: new Date(Date.now() + pair.refreshMaxAge)
      }
    });
    return pair;
  }

  private async createTokenPair(
    userId: string,
    companyId: string,
    rememberMe: boolean
  ): Promise<TokenPair & { refreshId: string }> {
    const refreshId = randomUUID();
    const refreshMaxAge = rememberMe ? REFRESH_TOKEN_TTL_MS : 12 * 60 * 60 * 1000;
    const accessTtl = this.config.getOrThrow<string>("JWT_ACCESS_TTL").trim();
    const accessMaxAge = getDurationMilliseconds(accessTtl);
    const accessToken = await this.jwt.signAsync(
      { sub: userId, companyId },
      {
        secret: this.config.getOrThrow<string>("JWT_ACCESS_SECRET"),
        expiresIn: accessMaxAge / 1000
      }
    );
    const refreshToken = await this.jwt.signAsync(
      { sub: userId, companyId, jti: refreshId, rememberMe },
      {
        secret: this.config.getOrThrow<string>("JWT_REFRESH_SECRET"),
        expiresIn: rememberMe ? "7d" : "12h"
      }
    );
    return {
      accessToken,
      refreshToken,
      refreshId,
      accessMaxAge,
      refreshMaxAge
    };
  }

  private digest(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }

  private async hasActiveMembership(userId: string, companyId: string): Promise<boolean> {
    const [company, memberships] = await Promise.all([
      this.prisma.company.findUnique({
        where: { id: companyId },
        select: { isActive: true }
      }),
      this.prisma.userRole.findMany({
        where: { userId, companyId },
        select: { role: { select: { companyId: true } } }
      })
    ]);
    return Boolean(
      company?.isActive &&
        memberships.some(({ role }) => role.companyId === null || role.companyId === companyId)
    );
  }
}
