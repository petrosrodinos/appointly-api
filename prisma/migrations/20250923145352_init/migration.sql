/*
  Warnings:

  - You are about to drop the `holidays` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."holidays" DROP CONSTRAINT "holidays_account_uuid_fkey";

-- DropForeignKey
ALTER TABLE "public"."holidays" DROP CONSTRAINT "holidays_service_uuid_fkey";

-- DropTable
DROP TABLE "public"."holidays";

-- CreateTable
CREATE TABLE "public"."closure_periods" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "service_uuid" TEXT,
    "date_from" TEXT NOT NULL,
    "date_to" TEXT,
    "time_from" TEXT,
    "time_to" TEXT,
    "description" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "closure_periods_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "closure_periods_uuid_key" ON "public"."closure_periods"("uuid");

-- CreateIndex
CREATE INDEX "closure_periods_uuid_idx" ON "public"."closure_periods"("uuid");

-- CreateIndex
CREATE INDEX "closure_periods_account_uuid_idx" ON "public"."closure_periods"("account_uuid");

-- AddForeignKey
ALTER TABLE "public"."closure_periods" ADD CONSTRAINT "closure_periods_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."closure_periods" ADD CONSTRAINT "closure_periods_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
