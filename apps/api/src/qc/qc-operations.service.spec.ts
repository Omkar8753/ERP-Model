import { NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { QcOperationsService } from "./qc-operations.service";

describe("QcOperationsService", () => {
  const transaction = {
    qcOrder: {
      create: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn()
    },
    auditLog: { create: jest.fn() }
  };
  const prismaMock = {
    $transaction: jest.fn((callback: (tx: typeof transaction) => Promise<unknown>) => callback(transaction)),
    qcOrder: { findMany: jest.fn() }
  };
  const prisma = prismaMock as unknown as PrismaService;
  const service = new QcOperationsService(prisma);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("writes order and audit record in the same tenant-scoped transaction", async () => {
    const order = { id: "order-id", externalOrderId: "ORDER-1" };
    transaction.qcOrder.create.mockResolvedValue(order);
    transaction.auditLog.create.mockResolvedValue({});

    await service.createOrder(
      { companyId: "company-a", actorId: "user-a" },
      { externalOrderId: "ORDER-1", locationRef: "store-1", totalAmount: "42.00" }
    );

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(transaction.qcOrder.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ companyId: "company-a" })
    });
    expect(transaction.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        companyId: "company-a",
        actorId: "user-a",
        action: "qc.order.created",
        entityId: "order-id"
      })
    });
  });

  it("does not mutate or audit an order outside the authenticated tenant", async () => {
    transaction.qcOrder.findFirst.mockResolvedValue(null);

    await expect(
      service.updateOrderStatus(
        { companyId: "company-a", actorId: "user-a" },
        "order-from-company-b",
        { status: "ACCEPTED" }
      )
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(transaction.qcOrder.findFirst).toHaveBeenCalledWith({
      where: { id: "order-from-company-b", companyId: "company-a" },
      select: { id: true, status: true }
    });
    expect(transaction.qcOrder.update).not.toHaveBeenCalled();
    expect(transaction.auditLog.create).not.toHaveBeenCalled();
  });

  it("scopes list queries and nested assignments to the authenticated tenant", async () => {
    prismaMock.qcOrder.findMany.mockResolvedValue([]);

    await service.listOrders("company-a");

    expect(prismaMock.qcOrder.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { companyId: "company-a" },
        include: { assignments: expect.objectContaining({ where: { companyId: "company-a" } }) }
      })
    );
  });
});
