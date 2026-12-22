import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { Request, Response } from "express";
import { Throttle } from "@nestjs/throttler";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "./auth.constants";
import { AuthService } from "./auth.service";
import { AuthenticatedRequest, TokenPair } from "./auth.types";
import { JwtAuthGuard } from "./jwt-auth.guard";
import { ChangePasswordDto } from "./dto/change-password.dto";
import { LoginDto } from "./dto/login.dto";
import { PasswordResetConfirmDto } from "./dto/password-reset-confirm.dto";
import { PasswordResetRequestDto } from "./dto/password-reset-request.dto";

@ApiTags("authentication")
@Controller("auth")
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService
  ) {}

  @Post("login")
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: "Start a tenant-scoped session with company slug, email, and password" })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response
  ) {
    const result = await this.auth.login(dto.email, dto.password, dto.companySlug, dto.rememberMe);
    this.setCookies(response, result.tokens);
    return {
      mustChangePassword: result.mustChangePassword,
      user: await this.auth.currentUser(result.userId, result.companyId)
    };
  }

  @Post("refresh")
  @ApiOperation({ summary: "Rotate the refresh session and access cookie" })
  async refresh(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const tokens = await this.auth.refresh(request.cookies?.[REFRESH_COOKIE]);
    this.setCookies(response, tokens);
    return { authenticated: true };
  }

  @Post("logout")
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    await this.auth.logout(request.cookies?.[REFRESH_COOKIE]);
    this.clearCookies(response);
    return { authenticated: false };
  }

  @Post("password-reset/request")
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  @ApiOperation({ summary: "Send a password reset email when an account exists" })
  async requestPasswordReset(@Body() dto: PasswordResetRequestDto) {
    return this.auth.requestPasswordReset(dto.email);
  }

  @Post("password-reset/confirm")
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: "Consume a reset link and update the account password" })
  async confirmPasswordReset(@Body() dto: PasswordResetConfirmDto) {
    return this.auth.confirmPasswordReset(dto.token, dto.newPassword);
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  async me(@Req() request: AuthenticatedRequest) {
    return this.auth.currentUser(request.user.sub, request.user.companyId);
  }

  @Post("change-password")
  @UseGuards(JwtAuthGuard)
  async changePassword(
    @Req() request: AuthenticatedRequest,
    @Body() dto: ChangePasswordDto,
    @Res({ passthrough: true }) response: Response
  ) {
    const tokens = await this.auth.changePassword(
      request.user.sub,
      request.user.companyId,
      dto.newPassword
    );
    this.setCookies(response, tokens);
    return { authenticated: true, mustChangePassword: false };
  }

  private setCookies(response: Response, tokens: TokenPair): void {
    const secure =
      this.config.get<string>("COOKIE_SECURE") === "true" ||
      this.config.get<string>("NODE_ENV") === "production";
    const common = { httpOnly: true, secure, sameSite: "strict" as const, path: "/" };
    response.cookie(ACCESS_COOKIE, tokens.accessToken, {
      ...common,
      maxAge: tokens.accessMaxAge
    });
    response.cookie(REFRESH_COOKIE, tokens.refreshToken, {
      ...common,
      maxAge: tokens.refreshMaxAge
    });
  }

  private clearCookies(response: Response): void {
    const secure =
      this.config.get<string>("COOKIE_SECURE") === "true" ||
      this.config.get<string>("NODE_ENV") === "production";
    const options = { httpOnly: true, secure, sameSite: "strict" as const, path: "/" };
    response.clearCookie(ACCESS_COOKIE, options);
    response.clearCookie(REFRESH_COOKIE, options);
  }
}
