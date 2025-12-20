/*
  Warnings:

  - You are about to drop the column `timezone` on the `bookings` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "public"."accounts_slug_idx";

-- DropIndex
DROP INDEX "public"."accounts_user_uuid_idx";

-- AlterTable
ALTER TABLE "public"."bookings" DROP COLUMN "timezone";

-- CreateIndex
CREATE INDEX "accounts_email_idx" ON "public"."accounts"("email");

-- CreateIndex
CREATE INDEX "accounts_phone_idx" ON "public"."accounts"("phone");
