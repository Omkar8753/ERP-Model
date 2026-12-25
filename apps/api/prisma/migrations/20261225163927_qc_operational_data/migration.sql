-- CreateEnum
CREATE TYPE "QcOrderStatus" AS ENUM ('PLACED', 'ACCEPTED', 'PICKING', 'READY', 'DISPATCHED', 'DELIVERED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "QcPickerStatus" AS ENUM ('AVAILABLE', 'ON_ORDER', 'OFFLINE');

-- CreateEnum
CREATE TYPE "QcPickerAssignmentStatus" AS ENUM ('ASSIGNED', 'PICKING', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "QcCashSessionStatus" AS ENUM ('OPEN', 'CLOSED', 'RECONCILED');

-- CreateEnum
CREATE TYPE "QcCashEntryType" AS ENUM ('COLLECTION', 'RIDER_SUBMISSION', 'REFUND', 'ADJUSTMENT');

-- DropForeignKey
ALTER TABLE "Department" DROP CONSTRAINT "Department_branchId_fkey";

-- CreateTable
CREATE TABLE "QcOrder" (
    "id" UUID NOT NULL,
    "companyId" UUID NOT NULL,
    "externalOrderId" TEXT NOT NULL,
    "locationRef" TEXT NOT NULL,
    "status" "QcOrderStatus" NOT NULL DEFAULT 'PLACED',
    "currency" CHAR(3) NOT NULL DEFAULT 'INR',
    "totalAmount" DECIMAL(12,2) NOT NULL,
    "placedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QcOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QcPicker" (
    "id" UUID NOT NULL,
    "companyId" UUID NOT NULL,
    "employeeRef" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "status" "QcPickerStatus" NOT NULL DEFAULT 'AVAILABLE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QcPicker_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QcPickerAssignment" (
    "id" UUID NOT NULL,
    "companyId" UUID NOT NULL,
    "orderId" UUID NOT NULL,
    "pickerId" UUID NOT NULL,
    "status" "QcPickerAssignmentStatus" NOT NULL DEFAULT 'ASSIGNED',
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QcPickerAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QcCashSession" (
    "id" UUID NOT NULL,
    "companyId" UUID NOT NULL,
    "locationRef" TEXT NOT NULL,
    "businessDate" DATE NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'INR',
    "openingFloat" DECIMAL(12,2) NOT NULL,
    "expectedCash" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "countedCash" DECIMAL(12,2),
    "variance" DECIMAL(12,2),
    "status" "QcCashSessionStatus" NOT NULL DEFAULT 'OPEN',
    "openedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "closedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QcCashSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QcCashEntry" (
    "id" UUID NOT NULL,
    "companyId" UUID NOT NULL,
    "sessionId" UUID NOT NULL,
    "orderId" UUID,
    "entryType" "QcCashEntryType" NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "reference" TEXT,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QcCashEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "QcOrder_companyId_idx" ON "QcOrder"("companyId");

-- CreateIndex
CREATE INDEX "QcOrder_companyId_status_placedAt_idx" ON "QcOrder"("companyId", "status", "placedAt");

-- CreateIndex
CREATE INDEX "QcOrder_companyId_locationRef_placedAt_idx" ON "QcOrder"("companyId", "locationRef", "placedAt");

-- CreateIndex
CREATE UNIQUE INDEX "QcOrder_companyId_id_key" ON "QcOrder"("companyId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "QcOrder_companyId_externalOrderId_key" ON "QcOrder"("companyId", "externalOrderId");

-- CreateIndex
CREATE INDEX "QcPicker_companyId_idx" ON "QcPicker"("companyId");

-- CreateIndex
CREATE INDEX "QcPicker_companyId_status_idx" ON "QcPicker"("companyId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "QcPicker_companyId_id_key" ON "QcPicker"("companyId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "QcPicker_companyId_employeeRef_key" ON "QcPicker"("companyId", "employeeRef");

-- CreateIndex
CREATE INDEX "QcPickerAssignment_companyId_idx" ON "QcPickerAssignment"("companyId");

-- CreateIndex
CREATE INDEX "QcPickerAssignment_companyId_orderId_assignedAt_idx" ON "QcPickerAssignment"("companyId", "orderId", "assignedAt");

-- CreateIndex
CREATE INDEX "QcPickerAssignment_companyId_pickerId_status_idx" ON "QcPickerAssignment"("companyId", "pickerId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "QcPickerAssignment_companyId_id_key" ON "QcPickerAssignment"("companyId", "id");

-- CreateIndex
CREATE INDEX "QcCashSession_companyId_idx" ON "QcCashSession"("companyId");

-- CreateIndex
CREATE INDEX "QcCashSession_companyId_status_businessDate_idx" ON "QcCashSession"("companyId", "status", "businessDate");

-- CreateIndex
CREATE UNIQUE INDEX "QcCashSession_companyId_id_key" ON "QcCashSession"("companyId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "QcCashSession_companyId_locationRef_businessDate_key" ON "QcCashSession"("companyId", "locationRef", "businessDate");

-- CreateIndex
CREATE INDEX "QcCashEntry_companyId_idx" ON "QcCashEntry"("companyId");

-- CreateIndex
CREATE INDEX "QcCashEntry_companyId_sessionId_createdAt_idx" ON "QcCashEntry"("companyId", "sessionId", "createdAt");

-- CreateIndex
CREATE INDEX "QcCashEntry_companyId_orderId_idx" ON "QcCashEntry"("companyId", "orderId");

-- CreateIndex
CREATE UNIQUE INDEX "QcCashEntry_companyId_id_key" ON "QcCashEntry"("companyId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Branch_companyId_id_key" ON "Branch"("companyId", "id");

-- AddForeignKey
ALTER TABLE "Department" ADD CONSTRAINT "Department_companyId_branchId_fkey" FOREIGN KEY ("companyId", "branchId") REFERENCES "Branch"("companyId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QcOrder" ADD CONSTRAINT "QcOrder_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QcPicker" ADD CONSTRAINT "QcPicker_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QcPickerAssignment" ADD CONSTRAINT "QcPickerAssignment_companyId_orderId_fkey" FOREIGN KEY ("companyId", "orderId") REFERENCES "QcOrder"("companyId", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QcPickerAssignment" ADD CONSTRAINT "QcPickerAssignment_companyId_pickerId_fkey" FOREIGN KEY ("companyId", "pickerId") REFERENCES "QcPicker"("companyId", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QcCashSession" ADD CONSTRAINT "QcCashSession_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QcCashEntry" ADD CONSTRAINT "QcCashEntry_companyId_sessionId_fkey" FOREIGN KEY ("companyId", "sessionId") REFERENCES "QcCashSession"("companyId", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QcCashEntry" ADD CONSTRAINT "QcCashEntry_companyId_orderId_fkey" FOREIGN KEY ("companyId", "orderId") REFERENCES "QcOrder"("companyId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
