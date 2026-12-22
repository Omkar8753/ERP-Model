import { Request } from "express";

export interface AccessClaims {
  sub: string;
  companyId: string;
  mustChangePassword?: boolean;
}

export interface AuthenticatedRequest extends Request {
  user: AccessClaims;
  companyId?: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  accessMaxAge: number;
  refreshMaxAge: number;
}
