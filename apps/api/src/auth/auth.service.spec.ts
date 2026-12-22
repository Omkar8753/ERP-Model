import { UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { compare, hash } from "bcryptjs";
import { createHash } from "node:crypto";
import { MailService } from "../mail/mail.service";
import { PrismaService } from "../prisma/prisma.service";
import { AuthService } from "./auth.service";

jest.mock("bcryptjs", () => ({
  compare: jest.fn(),
  hash: jest.fn()
}));

const transactionClient = {
  passwordResetToken: {
    deleteMany: jest.fn(),
    create: jest.fn()
  },
  user: { update: jest.fn() },
  refreshToken: { deleteMany: jest.fn() },
  auditLog: { create: jest.fn() }
};

describe("AuthService", () => {
  const user = {
    id: "user-1",
    email: "admin@example.test",
    passwordHash: "hashed-password",
    displayName: "Admin",
    isActive: true,
    mustChangePassword: true,
    failedLoginAttempts: 0,
    lockedUntil: null
  };
  const prisma = {
    company: {
      findUnique: jest.fn()
    },
    user: {
      findUnique: jest.fn(),
      update: jest.fn()
    },
    userRole: {
      findMany: jest.fn()
    },
    passwordResetToken: {
      findUnique: jest.fn(),
      deleteMany: jest.fn()
    },
    refreshToken: {
      create: jest.fn()
    },
    $transaction: jest.fn(
      async (callback: (transaction: typeof transactionClient) => Promise<unknown>) =>
        callback(transactionClient)
    )
  };
  const jwt = { signAsync: jest.fn() };
  const config = {
    getOrThrow: jest.fn((key: string) => {
      if (key === "WEB_ORIGIN") return "https://erp.example";
      if (key === "JWT_ACCESS_TTL") return "15m";
      return `${key}-secret`;
    }),
    get: jest.fn(() => "15m")
  };
  const mail = {
    assertConfigured: jest.fn(),
    sendPasswordReset: jest.fn()
  };
  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(
      prisma as unknown as PrismaService,
      jwt as unknown as JwtService,
      config as unknown as ConfigService,
      mail as unknown as MailService
    );
    prisma.company.findUnique.mockResolvedValue({
      id: "company-1",
      slug: "company-one",
      name: "Company One",
      isActive: true
    });
    prisma.user.findUnique.mockResolvedValue(user);
    prisma.userRole.findMany.mockResolvedValue([
      { role: { companyId: "company-1" } }
    ]);
    prisma.user.update.mockResolvedValue({ failedLoginAttempts: 0 });
    jwt.signAsync.mockResolvedValueOnce("access-token").mockResolvedValueOnce("refresh-token");
    prisma.refreshToken.create.mockResolvedValue({});
    prisma.passwordResetToken.findUnique.mockResolvedValue(null);
    prisma.passwordResetToken.deleteMany.mockResolvedValue({ count: 1 });
    transactionClient.passwordResetToken.deleteMany.mockResolvedValue({ count: 1 });
    transactionClient.passwordResetToken.create.mockResolvedValue({ id: "reset-1" });
    transactionClient.user.update.mockResolvedValue({});
    transactionClient.refreshToken.deleteMany.mockResolvedValue({ count: 1 });
    transactionClient.auditLog.create.mockResolvedValue({});
    mail.sendPasswordReset.mockResolvedValue(undefined);
  });

  it("normalizes the login email and issues a persisted refresh session", async () => {
    (compare as jest.Mock).mockResolvedValue(true);

    const result = await service.login(" ADMIN@example.test ", "a-strong-password", "company-one", true);

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: "admin@example.test" }
    });
    expect(prisma.company.findUnique).toHaveBeenCalledWith({
      where: { slug: "company-one" },
      select: { id: true, isActive: true }
    });
    expect(prisma.userRole.findMany).toHaveBeenCalledWith({
      where: { userId: user.id, companyId: "company-1" },
      select: { role: { select: { companyId: true } } }
    });
    expect(result.userId).toBe(user.id);
    expect(result.companyId).toBe("company-1");
    expect(result.mustChangePassword).toBe(true);
    expect(result.tokens.accessToken).toBe("access-token");
    expect(result.tokens.accessMaxAge).toBe(15 * 60 * 1000);
    expect(jwt.signAsync).toHaveBeenNthCalledWith(
      1,
      { sub: user.id, companyId: "company-1" },
      expect.objectContaining({ expiresIn: 15 * 60 })
    );
    expect(prisma.refreshToken.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ userId: user.id, tokenHash: expect.any(String) })
      })
    );
  });

  it("locks the account after the configured failed-password threshold", async () => {
    (compare as jest.Mock).mockResolvedValue(false);
    prisma.user.update
      .mockResolvedValueOnce({ failedLoginAttempts: 5 })
      .mockResolvedValueOnce({});

    await expect(
      service.login(user.email, "incorrect-password", "company-one", false)
    ).rejects.toBeInstanceOf(UnauthorizedException);

    expect(prisma.user.update).toHaveBeenLastCalledWith(
      expect.objectContaining({
        where: { id: user.id },
        data: { lockedUntil: expect.any(Date) }
      })
    );
  });

  it("rejects credentials without an explicit active-company membership", async () => {
    (compare as jest.Mock).mockResolvedValue(true);
    prisma.userRole.findMany.mockResolvedValue([]);

    await expect(service.login(user.email, "a-strong-password", "company-one", false)).rejects.toBeInstanceOf(
      UnauthorizedException
    );

    expect(jwt.signAsync).not.toHaveBeenCalled();
    expect(prisma.refreshToken.create).not.toHaveBeenCalled();
  });

  it("emails a single-use token hash instead of returning the reset secret", async () => {
    prisma.user.findUnique.mockResolvedValue({ id: user.id, isActive: true });

    await expect(service.requestPasswordReset(" ADMIN@example.test ")).resolves.toEqual({ accepted: true });

    const resetUrl = mail.sendPasswordReset.mock.calls[0][1] as string;
    const token = new URL(resetUrl).searchParams.get("token");
    const tokenHash = createHash("sha256").update(token ?? "").digest("hex");
    expect(mail.sendPasswordReset).toHaveBeenCalledWith(user.email, resetUrl);
    expect(transactionClient.passwordResetToken.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: user.id,
          tokenHash,
          expiresAt: expect.any(Date)
        })
      })
    );
    expect(token).toHaveLength(43);
  });

  it("does not reveal missing accounts or send unnecessary reset email", async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(service.requestPasswordReset("missing@example.test")).resolves.toEqual({
      accepted: true
    });
    expect(mail.sendPasswordReset).not.toHaveBeenCalled();
  });

  it("consumes a reset token, updates the password, and revokes existing sessions", async () => {
    const token = "one-time-reset-token-with-more-than-thirty-two-characters";
    const tokenHash = createHash("sha256").update(token).digest("hex");
    prisma.passwordResetToken.findUnique.mockResolvedValue({
      id: "reset-1",
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + 60_000),
      user: { id: user.id, isActive: true }
    });
    (hash as jest.Mock).mockResolvedValue("new-password-hash");

    await expect(service.confirmPasswordReset(token, "replacement-strong-password")).resolves.toEqual({
      accepted: true
    });

    expect(transactionClient.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: user.id },
        data: expect.objectContaining({
          passwordHash: "new-password-hash",
          mustChangePassword: false
        })
      })
    );
    expect(transactionClient.refreshToken.deleteMany).toHaveBeenCalledWith({
      where: { userId: user.id }
    });
    expect(transactionClient.auditLog.create).toHaveBeenCalled();
  });

  it("rejects unknown or expired reset tokens", async () => {
    await expect(
      service.confirmPasswordReset("invalid-reset-token-with-more-than-thirty-two-characters", "replacement-strong-password")
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
