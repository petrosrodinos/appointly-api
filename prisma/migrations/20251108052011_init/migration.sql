-- AlterTable
ALTER TABLE "public"."payments" ADD COLUMN     "net_amount" INTEGER DEFAULT 0,
ADD COLUMN     "total_fee_amount" INTEGER DEFAULT 0;
