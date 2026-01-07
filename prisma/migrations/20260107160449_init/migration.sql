-- AlterTable
ALTER TABLE "coupons" ALTER COLUMN "duration" DROP NOT NULL,
ALTER COLUMN "max_redemptions" DROP NOT NULL,
ALTER COLUMN "max_redemptions" DROP DEFAULT,
ALTER COLUMN "times_redeemed" DROP NOT NULL;
