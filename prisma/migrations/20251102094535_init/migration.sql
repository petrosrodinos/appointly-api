/*
  Warnings:

  - A unique constraint covering the columns `[stripe_customer_id]` on the table `accounts` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[stripe_subscription_id]` on the table `accounts` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."accounts" ADD COLUMN     "stripe_customer_id" TEXT,
ADD COLUMN     "stripe_subscription_id" TEXT;

-- CreateTable
CREATE TABLE "public"."coupons" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "stripe_coupon_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "coupons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."service_coupons" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "service_uuid" TEXT NOT NULL,
    "coupon_uuid" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "service_coupons_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "coupons_uuid_key" ON "public"."coupons"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "coupons_stripe_coupon_id_key" ON "public"."coupons"("stripe_coupon_id");

-- CreateIndex
CREATE INDEX "coupons_account_uuid_idx" ON "public"."coupons"("account_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "service_coupons_uuid_key" ON "public"."service_coupons"("uuid");

-- CreateIndex
CREATE INDEX "service_coupons_service_uuid_idx" ON "public"."service_coupons"("service_uuid");

-- CreateIndex
CREATE INDEX "service_coupons_coupon_uuid_idx" ON "public"."service_coupons"("coupon_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_stripe_customer_id_key" ON "public"."accounts"("stripe_customer_id");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_stripe_subscription_id_key" ON "public"."accounts"("stripe_subscription_id");

-- AddForeignKey
ALTER TABLE "public"."coupons" ADD CONSTRAINT "coupons_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."service_coupons" ADD CONSTRAINT "service_coupons_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."service_coupons" ADD CONSTRAINT "service_coupons_coupon_uuid_fkey" FOREIGN KEY ("coupon_uuid") REFERENCES "public"."coupons"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
