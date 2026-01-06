-- AlterTable
ALTER TABLE "promotion_codes" ADD COLUMN     "first_time_transaction" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "minimum_amount" INTEGER,
ADD COLUMN     "minimum_amount_currency" TEXT NOT NULL DEFAULT 'eur';
