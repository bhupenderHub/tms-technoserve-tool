BEGIN;

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "tms_enquiries";
SET LOCAL search_path TO "tms_enquiries";
REVOKE ALL ON SCHEMA "tms_enquiries" FROM PUBLIC;

-- CreateEnum
CREATE TYPE "EnquiryService" AS ENUM ('NEW_MOULD_MANUFACTURING', 'MOULD_REPAIR');

-- CreateEnum
CREATE TYPE "EnquiryStatus" AS ENUM ('NEW', 'CONTACTED', 'UNDER_REVIEW', 'QUALIFIED', 'QUOTATION_SENT', 'ACCEPTED', 'CONVERTED', 'ON_HOLD', 'REJECTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "EnquiryUrgency" AS ENUM ('STANDARD', 'PLANNING', 'NEEDED_SOON', 'PRODUCTION_STOPPED');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('ENQUIRY_RECEIVED');

-- CreateEnum
CREATE TYPE "NotificationStatus" AS ENUM ('PENDING', 'PROCESSING', 'RETRY', 'SENT', 'SIMULATED', 'FAILED');

-- CreateTable
CREATE TABLE "customers" (
    "id" UUID NOT NULL,
    "fullName" VARCHAR(100) NOT NULL,
    "phone" VARCHAR(16) NOT NULL,
    "email" VARCHAR(160),
    "company" VARCHAR(120),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enquiries" (
    "id" UUID NOT NULL,
    "reference" VARCHAR(23) NOT NULL,
    "customerId" UUID NOT NULL,
    "service" "EnquiryService" NOT NULL,
    "status" "EnquiryStatus" NOT NULL DEFAULT 'NEW',
    "industry" VARCHAR(48),
    "component" VARCHAR(120) NOT NULL,
    "requirementDescription" VARCHAR(2000) NOT NULL,
    "sourcePage" VARCHAR(120),
    "timeline" VARCHAR(120),
    "urgency" "EnquiryUrgency" NOT NULL DEFAULT 'STANDARD',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "enquiries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "manufacturing_requirements" (
    "enquiryId" UUID NOT NULL,
    "service" "EnquiryService" NOT NULL DEFAULT 'NEW_MOULD_MANUFACTURING',
    "expectedProductionVolume" VARCHAR(120),
    "preferredMaterial" VARCHAR(120),
    "componentDimensions" VARCHAR(120),
    "cavityRequirement" VARCHAR(120),
    "additionalRequirements" VARCHAR(2000),

    CONSTRAINT "manufacturing_requirements_pkey" PRIMARY KEY ("enquiryId")
);

-- CreateTable
CREATE TABLE "repair_requirements" (
    "enquiryId" UUID NOT NULL,
    "service" "EnquiryService" NOT NULL DEFAULT 'MOULD_REPAIR',
    "existingMouldIssue" VARCHAR(2000) NOT NULL,
    "mouldDimensions" VARCHAR(120),
    "approximateMouldWeight" VARCHAR(120),
    "productionImpact" VARCHAR(120),
    "additionalRepairDetails" VARCHAR(2000),

    CONSTRAINT "repair_requirements_pkey" PRIMARY KEY ("enquiryId")
);

-- CreateTable
CREATE TABLE "enquiry_status_history" (
    "id" UUID NOT NULL,
    "enquiryId" UUID NOT NULL,
    "previousStatus" "EnquiryStatus",
    "newStatus" "EnquiryStatus" NOT NULL,
    "actor" VARCHAR(120),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "enquiry_status_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enquiry_idempotency" (
    "keyDigest" CHAR(64) NOT NULL,
    "fingerprint" CHAR(64) NOT NULL,
    "enquiryId" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "enquiry_idempotency_pkey" PRIMARY KEY ("keyDigest")
);

-- CreateTable
CREATE TABLE "notification_outbox" (
    "id" UUID NOT NULL,
    "enquiryId" UUID NOT NULL,
    "type" "NotificationType" NOT NULL,
    "status" "NotificationStatus" NOT NULL DEFAULT 'PENDING',
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "lastError" VARCHAR(64),
    "nextAttemptAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "notification_outbox_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enquiry_rate_windows" (
    "bucket" VARCHAR(64) NOT NULL,
    "windowStart" TIMESTAMPTZ(3) NOT NULL,
    "requests" INTEGER NOT NULL,

    CONSTRAINT "enquiry_rate_windows_pkey" PRIMARY KEY ("bucket","windowStart")
);

-- CreateIndex
CREATE UNIQUE INDEX "enquiries_reference_key" ON "enquiries"("reference");

-- CreateIndex
CREATE INDEX "enquiries_customerId_idx" ON "enquiries"("customerId");

-- CreateIndex
CREATE INDEX "enquiries_status_createdAt_idx" ON "enquiries"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "enquiries_id_service_key" ON "enquiries"("id", "service");

-- CreateIndex
CREATE UNIQUE INDEX "manufacturing_requirements_enquiryId_service_key" ON "manufacturing_requirements"("enquiryId", "service");

-- CreateIndex
CREATE UNIQUE INDEX "repair_requirements_enquiryId_service_key" ON "repair_requirements"("enquiryId", "service");

-- CreateIndex
CREATE INDEX "enquiry_status_history_enquiryId_createdAt_idx" ON "enquiry_status_history"("enquiryId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "enquiry_idempotency_enquiryId_key" ON "enquiry_idempotency"("enquiryId");

-- CreateIndex
CREATE INDEX "notification_outbox_status_nextAttemptAt_idx" ON "notification_outbox"("status", "nextAttemptAt");

-- CreateIndex
CREATE UNIQUE INDEX "notification_outbox_enquiryId_type_key" ON "notification_outbox"("enquiryId", "type");

-- CreateIndex
CREATE INDEX "enquiry_rate_windows_windowStart_idx" ON "enquiry_rate_windows"("windowStart");

-- AddForeignKey
ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "manufacturing_requirements" ADD CONSTRAINT "manufacturing_requirements_enquiryId_service_fkey" FOREIGN KEY ("enquiryId", "service") REFERENCES "enquiries"("id", "service") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repair_requirements" ADD CONSTRAINT "repair_requirements_enquiryId_service_fkey" FOREIGN KEY ("enquiryId", "service") REFERENCES "enquiries"("id", "service") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiry_status_history" ADD CONSTRAINT "enquiry_status_history_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "enquiries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiry_idempotency" ADD CONSTRAINT "enquiry_idempotency_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "enquiries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_outbox" ADD CONSTRAINT "notification_outbox_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "enquiries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Protect invariants Prisma cannot express as schema-level checks.
ALTER TABLE "customers" ADD CONSTRAINT "customers_normalized_phone"
  CHECK ("phone" ~ '^[+][1-9][0-9]{6,14}$');
ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_service_urgency"
  CHECK (("service" = 'MOULD_REPAIR') = ("urgency" <> 'STANDARD'));
ALTER TABLE "manufacturing_requirements" ADD CONSTRAINT "manufacturing_requirements_service"
  CHECK ("service" = 'NEW_MOULD_MANUFACTURING');
ALTER TABLE "repair_requirements" ADD CONSTRAINT "repair_requirements_service"
  CHECK ("service" = 'MOULD_REPAIR');
ALTER TABLE "enquiry_idempotency" ADD CONSTRAINT "enquiry_idempotency_expiry"
  CHECK ("expiresAt" > "createdAt");
ALTER TABLE "notification_outbox" ADD CONSTRAINT "notification_outbox_attempt_count"
  CHECK ("attemptCount" >= 0);
ALTER TABLE "enquiry_rate_windows" ADD CONSTRAINT "enquiry_rate_windows_positive_requests"
  CHECK ("requests" > 0);

-- With no policies, table owners can use the schema and ordinary roles have no row access.
ALTER TABLE "customers" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "enquiries" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "manufacturing_requirements" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "repair_requirements" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "enquiry_status_history" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "enquiry_idempotency" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "notification_outbox" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "enquiry_rate_windows" ENABLE ROW LEVEL SECURITY;

COMMIT;
