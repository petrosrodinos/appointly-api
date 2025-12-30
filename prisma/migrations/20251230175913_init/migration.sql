/*
  Warnings:

  - The values [SUPPORT] on the enum `AccountType` will be removed. If these variants are still used in the database, this will fail.

*/
-- CreateEnum
CREATE TYPE "EmployeeRole" AS ENUM ('STAFF', 'MANAGER', 'MARKETING', 'ACCOUNTING');

-- AlterEnum
BEGIN;
CREATE TYPE "AccountType_new" AS ENUM ('CLIENT', 'PROVIDER', 'SUB_PROVIDER', 'CUSTOMER', 'EMPLOYEE');
ALTER TABLE "public"."bookings" ALTER COLUMN "creator_type" DROP DEFAULT;
ALTER TABLE "accounts" ALTER COLUMN "account_type" TYPE "AccountType_new" USING ("account_type"::text::"AccountType_new");
ALTER TABLE "bookings" ALTER COLUMN "creator_type" TYPE "AccountType_new" USING ("creator_type"::text::"AccountType_new");
ALTER TYPE "AccountType" RENAME TO "AccountType_old";
ALTER TYPE "AccountType_new" RENAME TO "AccountType";
DROP TYPE "public"."AccountType_old";
ALTER TABLE "bookings" ALTER COLUMN "creator_type" SET DEFAULT 'PROVIDER';
COMMIT;

-- AlterEnum
ALTER TYPE "AuthRole" ADD VALUE 'SUPPORT';

-- DropIndex
DROP INDEX "accounts_user_uuid_account_type_key";

-- AlterTable
ALTER TABLE "bookings" ADD COLUMN     "employee_uuid" TEXT;

-- CreateTable
CREATE TABLE "account_employees" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "provider_uuid" TEXT NOT NULL,
    "employee_uuid" TEXT NOT NULL,
    "role" "EmployeeRole" NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "account_employees_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_services" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "employee_uuid" TEXT NOT NULL,
    "service_uuid" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "employee_services_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "account_employees_uuid_key" ON "account_employees"("uuid");

-- CreateIndex
CREATE INDEX "account_employees_provider_uuid_idx" ON "account_employees"("provider_uuid");

-- CreateIndex
CREATE INDEX "account_employees_employee_uuid_idx" ON "account_employees"("employee_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "account_employees_provider_uuid_employee_uuid_key" ON "account_employees"("provider_uuid", "employee_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "employee_services_uuid_key" ON "employee_services"("uuid");

-- CreateIndex
CREATE INDEX "employee_services_employee_uuid_idx" ON "employee_services"("employee_uuid");

-- CreateIndex
CREATE INDEX "employee_services_service_uuid_idx" ON "employee_services"("service_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "employee_services_employee_uuid_service_uuid_key" ON "employee_services"("employee_uuid", "service_uuid");

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_employee_uuid_fkey" FOREIGN KEY ("employee_uuid") REFERENCES "account_employees"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "account_employees" ADD CONSTRAINT "account_employees_provider_uuid_fkey" FOREIGN KEY ("provider_uuid") REFERENCES "accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "account_employees" ADD CONSTRAINT "account_employees_employee_uuid_fkey" FOREIGN KEY ("employee_uuid") REFERENCES "accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_services" ADD CONSTRAINT "employee_services_employee_uuid_fkey" FOREIGN KEY ("employee_uuid") REFERENCES "account_employees"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_services" ADD CONSTRAINT "employee_services_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "services"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
