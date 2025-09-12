/*
  Warnings:

  - You are about to drop the column `banner` on the `accounts` table. All the data in the column will be lost.
  - You are about to drop the column `logo` on the `accounts` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[logo_uuid]` on the table `accounts` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[banner_uuid]` on the table `accounts` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."accounts" DROP COLUMN "banner",
DROP COLUMN "logo",
ADD COLUMN     "banner_uuid" TEXT,
ADD COLUMN     "logo_uuid" TEXT;

-- CreateTable
CREATE TABLE "public"."documents" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT,
    "service_uuid" TEXT,
    "filename" TEXT NOT NULL,
    "mimetype" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "url" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "documents_uuid_key" ON "public"."documents"("uuid");

-- CreateIndex
CREATE INDEX "documents_account_uuid_idx" ON "public"."documents"("account_uuid");

-- CreateIndex
CREATE INDEX "documents_service_uuid_idx" ON "public"."documents"("service_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_logo_uuid_key" ON "public"."accounts"("logo_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_banner_uuid_key" ON "public"."accounts"("banner_uuid");

-- AddForeignKey
ALTER TABLE "public"."accounts" ADD CONSTRAINT "accounts_logo_uuid_fkey" FOREIGN KEY ("logo_uuid") REFERENCES "public"."documents"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."accounts" ADD CONSTRAINT "accounts_banner_uuid_fkey" FOREIGN KEY ("banner_uuid") REFERENCES "public"."documents"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."documents" ADD CONSTRAINT "documents_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
