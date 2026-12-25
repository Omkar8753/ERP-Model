import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException
} from "@nestjs/common";
import { Prisma, QcCashEntryType, QcOrderStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { writeAuditLog } from "../audit/write-audit-log";
import {
  CloseQcCashSessionDto,
  CreateQcCashEntryDto,
  CreateQcCashSessionDto,
  CreateQcOrderDto,
  CreateQcPickerAssignmentDto,
  CreateQcPickerDto,
  UpdateQcOrderStatusDto,
  UpdateQcPickerAssignmentStatusDto
} from "./qc.dto";

interface ActorContext {
  companyId: string;
  actorId: string;
}

@Injectable()
export class QcOperationsService {
  constructor(private readonly prisma: PrismaService) {}

  async listOrders(companyId: string) {
    return this.prisma.qcOrder.findMany({
      where: { companyId },
      orderBy: { placedAt: "desc" },
      take: 100,
      include: {
        assignments: {
          where: { companyId },
          include: { picker: { select: { id: true, displayName: true, employeeRef: true } } }
        }
      }
    });
  }

  async createOrder(actor: ActorContext, dto: CreateQcOrderDto) {
    const totalAmount = new Prisma.Decimal(dto.totalAmount);
    if (!totalAmount.isPositive()) throw new BadRequestException("Order amount must be greater than zero");

    try {
      return await this.prisma.$transaction(async (transaction) => {
        const order = await transaction.qcOrder.create({
          data: {
            companyId: actor.companyId,
            externalOrderId: dto.externalOrderId.trim(),
            locationRef: dto.locationRef.trim(),
            totalAmount
          }
        });
        await writeAuditLog({
          transaction,
          ...actor,
          action: "qc.order.created",
          entityType: "QcOrder",
          entityId: order.id,
          metadata: { externalOrderId: order.externalOrderId }
        });
        return order;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ConflictException("An order with this external order ID already exists");
      }
      throw error;
    }
  }

  async updateOrderStatus(actor: ActorContext, orderId: string, dto: UpdateQcOrderStatusDto) {
    return this.prisma.$transaction(async (transaction) => {
      const order = await transaction.qcOrder.findFirst({
        where: { id: orderId, companyId: actor.companyId },
        select: { id: true, status: true }
      });
      if (!order) throw new NotFoundException("Order was not found");

      const updated = await transaction.qcOrder.update({
        where: { companyId_id: { companyId: actor.companyId, id: orderId } },
        data: { status: dto.status }
      });
      await writeAuditLog({
        transaction,
        ...actor,
        action: "qc.order.status_updated",
        entityType: "QcOrder",
        entityId: orderId,
        metadata: { previousStatus: order.status, status: dto.status }
      });
      return updated;
    });
  }

  async listPickers(companyId: string) {
    return this.prisma.qcPicker.findMany({
      where: { companyId },
      orderBy: { displayName: "asc" },
      take: 100,
      include: {
        assignments: {
          where: { companyId, status: { in: ["ASSIGNED", "PICKING"] } },
          orderBy: { assignedAt: "desc" },
          include: { order: { select: { id: true, externalOrderId: true, status: true } } }
        }
      }
    });
  }

  async createPicker(actor: ActorContext, dto: CreateQcPickerDto) {
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const picker = await transaction.qcPicker.create({
          data: {
            companyId: actor.companyId,
            employeeRef: dto.employeeRef.trim(),
            displayName: dto.displayName.trim()
          }
        });
        await writeAuditLog({
          transaction,
          ...actor,
          action: "qc.picker.created",
          entityType: "QcPicker",
          entityId: picker.id,
          metadata: { employeeRef: picker.employeeRef }
        });
        return picker;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ConflictException("A picker with this employee reference already exists");
      }
      throw error;
    }
  }

  async assignPicker(actor: ActorContext, dto: CreateQcPickerAssignmentDto) {
    return this.prisma.$transaction(async (transaction) => {
      const [order, picker] = await Promise.all([
        transaction.qcOrder.findFirst({
          where: { id: dto.orderId, companyId: actor.companyId },
          select: { id: true, status: true }
        }),
        transaction.qcPicker.findFirst({
          where: { id: dto.pickerId, companyId: actor.companyId },
          select: { id: true, status: true }
        })
      ]);
      if (!order || !picker) throw new NotFoundException("Order or picker was not found");
      if (["CANCELLED", "DELIVERED", "DISPATCHED"].includes(order.status)) {
        throw new BadRequestException("This order cannot be assigned");
      }
      if (picker.status !== "AVAILABLE") throw new ConflictException("Picker is not available");

      const reserved = await transaction.qcPicker.updateMany({
        where: { id: picker.id, companyId: actor.companyId, status: "AVAILABLE" },
        data: { status: "ON_ORDER" }
      });
      if (reserved.count !== 1) throw new ConflictException("Picker is no longer available");

      const assignment = await transaction.qcPickerAssignment.create({
        data: {
          companyId: actor.companyId,
          orderId: order.id,
          pickerId: picker.id
        },
        include: { picker: { select: { id: true, displayName: true } } }
      });
      if (order.status === "PLACED" || order.status === "ACCEPTED") {
        await transaction.qcOrder.update({
          where: { companyId_id: { companyId: actor.companyId, id: order.id } },
          data: { status: "PICKING" }
        });
      }
      await writeAuditLog({
        transaction,
        ...actor,
        action: "qc.picker.assigned",
        entityType: "QcPickerAssignment",
        entityId: assignment.id,
        metadata: { orderId: order.id, pickerId: picker.id }
      });
      return assignment;
    });
  }

  async updateAssignmentStatus(
    actor: ActorContext,
    assignmentId: string,
    dto: UpdateQcPickerAssignmentStatusDto
  ) {
    return this.prisma.$transaction(async (transaction) => {
      const assignment = await transaction.qcPickerAssignment.findFirst({
        where: { id: assignmentId, companyId: actor.companyId },
        select: { id: true, pickerId: true, status: true }
      });
      if (!assignment) throw new NotFoundException("Picker assignment was not found");

      const updated = await transaction.qcPickerAssignment.update({
        where: { companyId_id: { companyId: actor.companyId, id: assignmentId } },
        data: {
          status: dto.status,
          completedAt: dto.status === "COMPLETED" ? new Date() : null
        }
      });
      if (dto.status === "COMPLETED" || dto.status === "CANCELLED") {
        const remaining = await transaction.qcPickerAssignment.count({
          where: {
            companyId: actor.companyId,
            pickerId: assignment.pickerId,
            status: { in: ["ASSIGNED", "PICKING"] }
          }
        });
        if (remaining === 0) {
          await transaction.qcPicker.update({
            where: { companyId_id: { companyId: actor.companyId, id: assignment.pickerId } },
            data: { status: "AVAILABLE" }
          });
        }
      }
      await writeAuditLog({
        transaction,
        ...actor,
        action: "qc.picker_assignment.status_updated",
        entityType: "QcPickerAssignment",
        entityId: assignmentId,
        metadata: { previousStatus: assignment.status, status: dto.status }
      });
      return updated;
    });
  }

  async listCashSessions(companyId: string) {
    return this.prisma.qcCashSession.findMany({
      where: { companyId },
      orderBy: [{ businessDate: "desc" }, { openedAt: "desc" }],
      take: 100,
      include: { entries: { where: { companyId }, orderBy: { createdAt: "desc" } } }
    });
  }

  async createCashSession(actor: ActorContext, dto: CreateQcCashSessionDto) {
    const openingFloat = new Prisma.Decimal(dto.openingFloat);
    const businessDate = new Date(`${dto.businessDate}T00:00:00.000Z`);
    if (Number.isNaN(businessDate.getTime()) || businessDate.toISOString().slice(0, 10) !== dto.businessDate) {
      throw new BadRequestException("Business date is invalid");
    }

    try {
      return await this.prisma.$transaction(async (transaction) => {
        const session = await transaction.qcCashSession.create({
          data: {
            companyId: actor.companyId,
            locationRef: dto.locationRef.trim(),
            businessDate,
            openingFloat,
            expectedCash: openingFloat
          }
        });
        await writeAuditLog({
          transaction,
          ...actor,
          action: "qc.cash_session.opened",
          entityType: "QcCashSession",
          entityId: session.id,
          metadata: { locationRef: session.locationRef, businessDate: dto.businessDate }
        });
        return session;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ConflictException("A cash session already exists for this location and business date");
      }
      throw error;
    }
  }

  async createCashEntry(actor: ActorContext, sessionId: string, dto: CreateQcCashEntryDto) {
    const amount = new Prisma.Decimal(dto.amount);
    if (amount.isZero()) throw new BadRequestException("Cash entry amount must not be zero");
    if (dto.entryType !== QcCashEntryType.ADJUSTMENT && !amount.isPositive()) {
      throw new BadRequestException("Cash entry amount must be positive for this entry type");
    }
    const signedAmount =
      dto.entryType === QcCashEntryType.REFUND
        ? amount.negated()
        : amount;

    return this.prisma.$transaction(async (transaction) => {
      const session = await transaction.qcCashSession.findFirst({
        where: { id: sessionId, companyId: actor.companyId, status: "OPEN" },
        select: { id: true }
      });
      if (!session) throw new NotFoundException("Open cash session was not found");
      if (dto.orderId) {
        const order = await transaction.qcOrder.findFirst({
          where: { id: dto.orderId, companyId: actor.companyId },
          select: { id: true }
        });
        if (!order) throw new NotFoundException("Order was not found");
      }

      const entry = await transaction.qcCashEntry.create({
        data: {
          companyId: actor.companyId,
          sessionId,
          orderId: dto.orderId,
          entryType: dto.entryType,
          amount,
          reference: dto.reference?.trim(),
          note: dto.note?.trim()
        }
      });
      await transaction.qcCashSession.update({
        where: { companyId_id: { companyId: actor.companyId, id: sessionId } },
        data: { expectedCash: { increment: signedAmount } }
      });
      await writeAuditLog({
        transaction,
        ...actor,
        action: "qc.cash_entry.created",
        entityType: "QcCashEntry",
        entityId: entry.id,
        metadata: { sessionId, entryType: dto.entryType, amount: dto.amount }
      });
      return entry;
    });
  }

  async closeCashSession(actor: ActorContext, sessionId: string, dto: CloseQcCashSessionDto) {
    const countedCash = new Prisma.Decimal(dto.countedCash);
    return this.prisma.$transaction(async (transaction) => {
      const session = await transaction.qcCashSession.findFirst({
        where: { id: sessionId, companyId: actor.companyId, status: "OPEN" },
        select: { id: true, expectedCash: true }
      });
      if (!session) throw new NotFoundException("Open cash session was not found");
      const variance = countedCash.minus(session.expectedCash);
      const updated = await transaction.qcCashSession.update({
        where: { companyId_id: { companyId: actor.companyId, id: sessionId } },
        data: {
          countedCash,
          variance,
          status: "CLOSED",
          closedAt: new Date()
        }
      });
      await writeAuditLog({
        transaction,
        ...actor,
        action: "qc.cash_session.closed",
        entityType: "QcCashSession",
        entityId: sessionId,
        metadata: {
          expectedCash: session.expectedCash.toString(),
          countedCash: dto.countedCash,
          variance: variance.toString()
        }
      });
      return updated;
    });
  }

  async listAuditLogs(companyId: string) {
    return this.prisma.auditLog.findMany({
      where: { companyId, action: { startsWith: "qc." } },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        action: true,
        entityType: true,
        entityId: true,
        metadata: true,
        createdAt: true,
        actor: { select: { displayName: true } }
      }
    });
  }

  actorContext(request: { companyId?: string; user: { companyId: string; sub: string } }): ActorContext {
    const companyId = request.companyId ?? request.user.companyId;
    if (!companyId || !request.user.sub) {
      throw new UnauthorizedException("A verified company session is required");
    }
    return { companyId, actorId: request.user.sub };
  }
}
