import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UnauthorizedException,
  UseGuards
} from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { resolveCompanyLogoUrl } from "@erp/types";
import { AuthenticatedRequest } from "../auth/auth.types";
import { CurrentRequest } from "../auth/current-request.decorator";
import { DomainTypeGuard } from "../auth/domain-type.guard";
import { RequireDomainType } from "../auth/domain-type.decorator";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { PermissionsGuard } from "../auth/permissions.guard";
import { RequirePermissions } from "../auth/permissions.decorator";
import { PrismaService } from "../prisma/prisma.service";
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
import { QcOperationsService } from "./qc-operations.service";

@ApiTags("quick-commerce")
@Controller("qc")
@UseGuards(JwtAuthGuard, PermissionsGuard, DomainTypeGuard)
@RequirePermissions("company.read")
@RequireDomainType("QUICK_COMMERCE_QC")
export class QcWorkspaceController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly operations: QcOperationsService
  ) {}

  @Get("workspace")
  @ApiOperation({ summary: "Read the QC workspace context for the authenticated tenant" })
  async workspace(@CurrentRequest() request: AuthenticatedRequest) {
    const companyId = request.companyId ?? request.user.companyId;
    if (!companyId) throw new UnauthorizedException("A verified company session is required");

    const company = await this.prisma.company.findFirst({
      where: {
        id: companyId,
        isActive: true,
        domainType: "QUICK_COMMERCE_QC",
        userRoles: { some: { userId: request.user.sub, companyId } }
      },
      select: {
        id: true,
        slug: true,
        name: true,
        domainType: true,
        logoUrl: true,
        primaryColor: true,
        secondaryColor: true,
        accentColor: true,
        portalTitle: true,
        tagline: true
      }
    });
    if (!company) throw new UnauthorizedException("Company access is no longer available");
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
    const permissions = new Set(
      assignments.flatMap((assignment) =>
        assignment.role.companyId === null || assignment.role.companyId === companyId
          ? assignment.role.rolePermissions.map(({ permission }) => permission.key)
          : []
      )
    );
    return {
      ...company,
      logoUrl: resolveCompanyLogoUrl(company.slug, company.logoUrl),
      permissions: [...permissions]
    };
  }

  @Get("orders")
  @RequirePermissions("company.read", "qc.orders.read")
  @ApiOperation({ summary: "List orders for the authenticated QC tenant" })
  listOrders(@CurrentRequest() request: AuthenticatedRequest) {
    return this.operations.listOrders(this.operations.actorContext(request).companyId);
  }

  @Post("orders")
  @RequirePermissions("company.read", "qc.orders.create")
  @ApiOperation({ summary: "Create a QC order" })
  createOrder(
    @CurrentRequest() request: AuthenticatedRequest,
    @Body() dto: CreateQcOrderDto
  ) {
    return this.operations.createOrder(this.operations.actorContext(request), dto);
  }

  @Post("orders/:id/status")
  @RequirePermissions("company.read", "qc.orders.update")
  @ApiOperation({ summary: "Update a QC order status" })
  updateOrderStatus(
    @CurrentRequest() request: AuthenticatedRequest,
    @Param("id", new ParseUUIDPipe()) orderId: string,
    @Body() dto: UpdateQcOrderStatusDto
  ) {
    return this.operations.updateOrderStatus(this.operations.actorContext(request), orderId, dto);
  }

  @Get("pickers")
  @RequirePermissions("company.read", "qc.pickers.read")
  @ApiOperation({ summary: "List pickers for the authenticated QC tenant" })
  listPickers(@CurrentRequest() request: AuthenticatedRequest) {
    return this.operations.listPickers(this.operations.actorContext(request).companyId);
  }

  @Post("pickers")
  @RequirePermissions("company.read", "qc.pickers.create")
  @ApiOperation({ summary: "Register a QC picker" })
  createPicker(
    @CurrentRequest() request: AuthenticatedRequest,
    @Body() dto: CreateQcPickerDto
  ) {
    return this.operations.createPicker(this.operations.actorContext(request), dto);
  }

  @Post("assignments")
  @RequirePermissions("company.read", "qc.pickers.update")
  @ApiOperation({ summary: "Assign a picker to an order" })
  assignPicker(
    @CurrentRequest() request: AuthenticatedRequest,
    @Body() dto: CreateQcPickerAssignmentDto
  ) {
    return this.operations.assignPicker(this.operations.actorContext(request), dto);
  }

  @Post("assignments/:id/status")
  @RequirePermissions("company.read", "qc.pickers.update")
  @ApiOperation({ summary: "Update a picker assignment status" })
  updateAssignmentStatus(
    @CurrentRequest() request: AuthenticatedRequest,
    @Param("id", new ParseUUIDPipe()) assignmentId: string,
    @Body() dto: UpdateQcPickerAssignmentStatusDto
  ) {
    return this.operations.updateAssignmentStatus(
      this.operations.actorContext(request),
      assignmentId,
      dto
    );
  }

  @Get("cash-sessions")
  @RequirePermissions("company.read", "qc.cash.read")
  @ApiOperation({ summary: "List cash sessions for the authenticated QC tenant" })
  listCashSessions(@CurrentRequest() request: AuthenticatedRequest) {
    return this.operations.listCashSessions(this.operations.actorContext(request).companyId);
  }

  @Post("cash-sessions")
  @RequirePermissions("company.read", "qc.cash.create")
  @ApiOperation({ summary: "Open a QC cash session" })
  createCashSession(
    @CurrentRequest() request: AuthenticatedRequest,
    @Body() dto: CreateQcCashSessionDto
  ) {
    return this.operations.createCashSession(this.operations.actorContext(request), dto);
  }

  @Post("cash-sessions/:id/entries")
  @RequirePermissions("company.read", "qc.cash.update")
  @ApiOperation({ summary: "Add an entry to an open QC cash session" })
  createCashEntry(
    @CurrentRequest() request: AuthenticatedRequest,
    @Param("id", new ParseUUIDPipe()) sessionId: string,
    @Body() dto: CreateQcCashEntryDto
  ) {
    return this.operations.createCashEntry(
      this.operations.actorContext(request),
      sessionId,
      dto
    );
  }

  @Post("cash-sessions/:id/close")
  @RequirePermissions("company.read", "qc.cash.update")
  @ApiOperation({ summary: "Close a QC cash session with its counted cash" })
  closeCashSession(
    @CurrentRequest() request: AuthenticatedRequest,
    @Param("id", new ParseUUIDPipe()) sessionId: string,
    @Body() dto: CloseQcCashSessionDto
  ) {
    return this.operations.closeCashSession(
      this.operations.actorContext(request),
      sessionId,
      dto
    );
  }

  @Get("audit-logs")
  @RequirePermissions("company.read", "audit.read")
  @ApiOperation({ summary: "List QC audit logs for the authenticated tenant" })
  listAuditLogs(@CurrentRequest() request: AuthenticatedRequest) {
    return this.operations.listAuditLogs(this.operations.actorContext(request).companyId);
  }
}
