/*
  Warnings:

  - A unique constraint covering the columns `[stripe_product_id]` on the table `services` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[stripe_price_id]` on the table `services` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."services" ADD COLUMN     "stripe_price_id" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "services_stripe_product_id_key" ON "public"."services"("stripe_product_id");

-- CreateIndex
CREATE UNIQUE INDEX "services_stripe_price_id_key" ON "public"."services"("stripe_price_id");
