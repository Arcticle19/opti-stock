-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT,
    "role" TEXT NOT NULL DEFAULT 'staff',
    "scope" TEXT NOT NULL DEFAULT 'OR-1',
    "status" TEXT NOT NULL DEFAULT 'active',
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuthLog" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "result" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuthLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LensItem" (
    "id" TEXT NOT NULL,
    "sku" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "iolType" TEXT NOT NULL,
    "stockType" TEXT NOT NULL,
    "diopter" TEXT NOT NULL,
    "cylinder" TEXT NOT NULL DEFAULT '-',
    "aConstant" TEXT NOT NULL DEFAULT '118.7',
    "dimensions" TEXT NOT NULL DEFAULT '6.0 / 13.0 mm',
    "lotNo" TEXT NOT NULL DEFAULT '-',
    "expiryDate" TEXT,
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "minStock" INTEGER NOT NULL DEFAULT 5,
    "cabinet" TEXT NOT NULL DEFAULT 'ตู้ OR-A01',
    "unitPrice" INTEGER NOT NULL DEFAULT 4500,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LensItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StockMovement" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "lensName" TEXT NOT NULL,
    "diopterSpec" TEXT NOT NULL,
    "lotNo" TEXT NOT NULL,
    "expiryLabel" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "referenceSub" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "recordedBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StockMovement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PurchaseOrder" (
    "id" TEXT NOT NULL,
    "poNumber" TEXT NOT NULL,
    "supplier" TEXT NOT NULL,
    "itemsSummary" TEXT NOT NULL,
    "dueDate" TEXT NOT NULL,
    "totalQty" INTEGER NOT NULL,
    "receivedQty" INTEGER NOT NULL DEFAULT 0,
    "totalAmount" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PurchaseOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConsignmentSummary" (
    "id" TEXT NOT NULL,
    "consignor" TEXT NOT NULL,
    "billingCycle" TEXT NOT NULL,
    "stockInOr" INTEGER NOT NULL,
    "usedThisMonth" INTEGER NOT NULL,
    "pendingAmount" INTEGER NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ConsignmentSummary_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrCase" (
    "id" TEXT NOT NULL,
    "caseTime" TEXT NOT NULL,
    "orRoom" TEXT NOT NULL,
    "eyeSide" TEXT NOT NULL,
    "patientName" TEXT NOT NULL,
    "hn" TEXT NOT NULL,
    "surgeon" TEXT NOT NULL,
    "primaryLens" TEXT NOT NULL,
    "primaryLot" TEXT NOT NULL,
    "primaryExp" TEXT NOT NULL,
    "backupLens" TEXT NOT NULL,
    "backupNote" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OrCase_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "PurchaseOrder_poNumber_key" ON "PurchaseOrder"("poNumber");

-- CreateIndex
CREATE UNIQUE INDEX "ConsignmentSummary_consignor_key" ON "ConsignmentSummary"("consignor");

