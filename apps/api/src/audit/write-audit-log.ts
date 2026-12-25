import { Prisma } from "@prisma/client";

interface WriteAuditLogInput {
  transaction: Prisma.TransactionClient;
  companyId: string;
  actorId: string;
  action: string;
  entityType: string;
  entityId?: string;
  metadata?: Prisma.InputJsonObject;
}

export async function writeAuditLog({
  transaction,
  companyId,
  actorId,
  action,
  entityType,
  entityId,
  metadata
}: WriteAuditLogInput): Promise<void> {
  await transaction.auditLog.create({
    data: {
      companyId,
      actorId,
      action,
      entityType,
      entityId,
      metadata
    }
  });
}
