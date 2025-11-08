/*
  Warnings:

  - A unique constraint covering the columns `[stripe_receipt_url]` on the table `payments` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."payments" ADD COLUMN     "stripe_receipt_url" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "payments_stripe_receipt_url_key" ON "public"."payments"("stripe_receipt_url");
