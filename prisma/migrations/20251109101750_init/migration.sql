/*
  Warnings:

  - You are about to alter the column `amount` on the `credits_usage` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.

*/
-- AlterTable
ALTER TABLE "public"."credits_usage" ALTER COLUMN "amount" SET DATA TYPE DECIMAL(10,2);
