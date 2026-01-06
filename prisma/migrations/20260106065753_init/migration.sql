/*
  Warnings:

  - Added the required column `duration` to the `coupons` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `coupons` table without a default value. This is not possible if the table is not empty.
  - Added the required column `account_uuid` to the `promotion_codes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `code` to the `promotion_codes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `account_uuid` to the `service_coupons` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "CouponDuration" AS ENUM ('ONCE', 'FOREVER', 'REPEATING');

-- AlterTable
ALTER TABLE "coupons" ADD COLUMN     "amount_off" INTEGER,
ADD COLUMN     "currency" TEXT NOT NULL DEFAULT 'eur',
ADD COLUMN     "duration" "CouponDuration" NOT NULL,
ADD COLUMN     "duration_in_months" INTEGER,
ADD COLUMN     "max_redemptions" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "metadata" JSONB,
ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "percent_off" INTEGER,
ADD COLUMN     "redeem_by" INTEGER,
ADD COLUMN     "times_redeemed" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "stripe_coupon_id" DROP NOT NULL;

-- AlterTable
ALTER TABLE "promotion_codes" ADD COLUMN     "account_uuid" TEXT NOT NULL,
ADD COLUMN     "active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "code" TEXT NOT NULL,
ADD COLUMN     "expires_at" INTEGER,
ADD COLUMN     "max_redemptions" INTEGER,
ADD COLUMN     "metadata" JSONB,
ADD COLUMN     "times_redeemed" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "stripe_promotion_code_id" DROP NOT NULL;

-- AlterTable
ALTER TABLE "service_coupons" ADD COLUMN     "account_uuid" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "service_coupons" ADD CONSTRAINT "service_coupons_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "promotion_codes" ADD CONSTRAINT "promotion_codes_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
