/*
  Warnings:

  - A unique constraint covering the columns `[provider_uuid,client_uuid]` on the table `customers` will be added. If there are existing duplicate values, this will fail.
  - Made the column `slots` on table `services` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "public"."services" ALTER COLUMN "slots" SET NOT NULL,
ALTER COLUMN "slots" SET DEFAULT 1;

-- CreateIndex
CREATE UNIQUE INDEX "customers_provider_uuid_client_uuid_key" ON "public"."customers"("provider_uuid", "client_uuid");
