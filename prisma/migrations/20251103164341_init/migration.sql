-- AlterTable
ALTER TABLE "public"."campaigns" ADD COLUMN     "price" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "status" SET DEFAULT 'DRAFT',
ALTER COLUMN "segment_type" SET DEFAULT 'ALL';

-- AlterTable
ALTER TABLE "public"."payments" ALTER COLUMN "platform_fee_amount" SET DEFAULT 0,
ALTER COLUMN "stripe_fee_amount" SET DEFAULT 0,
ALTER COLUMN "payout_amount" SET DEFAULT 0;
