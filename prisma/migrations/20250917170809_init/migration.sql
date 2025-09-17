/*
  Warnings:

  - A unique constraint covering the columns `[stripe_account_id]` on the table `accounts` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "public"."accounts" DROP CONSTRAINT "accounts_banner_uuid_fkey";

-- DropForeignKey
ALTER TABLE "public"."accounts" DROP CONSTRAINT "accounts_logo_uuid_fkey";

-- AlterTable
ALTER TABLE "public"."accounts" ADD COLUMN     "stripe_account_id" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "accounts_stripe_account_id_key" ON "public"."accounts"("stripe_account_id");

-- AddForeignKey
ALTER TABLE "public"."accounts" ADD CONSTRAINT "accounts_logo_uuid_fkey" FOREIGN KEY ("logo_uuid") REFERENCES "public"."documents"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."accounts" ADD CONSTRAINT "accounts_banner_uuid_fkey" FOREIGN KEY ("banner_uuid") REFERENCES "public"."documents"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
