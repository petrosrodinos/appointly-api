/*
  Warnings:

  - You are about to drop the column `payer_type` on the `payments` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "public"."PaymentContext" AS ENUM ('BOOKING', 'PLATFORM_FEE', 'CREDITS', 'SUBSCRIPTION', 'OTHER');

-- AlterTable
ALTER TABLE "public"."payments" DROP COLUMN "payer_type",
ADD COLUMN     "payment_context" "public"."PaymentContext" NOT NULL DEFAULT 'BOOKING',
ALTER COLUMN "currency" DROP NOT NULL,
ALTER COLUMN "currency" SET DEFAULT 'eur';
