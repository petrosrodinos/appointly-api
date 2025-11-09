/*
  Warnings:

  - You are about to alter the column `credits` on the `accounts` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Decimal(10,3)`.
  - You are about to alter the column `amount` on the `credits_usage` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Decimal(10,3)`.

*/
-- AlterTable
ALTER TABLE "public"."accounts" ALTER COLUMN "credits" SET DATA TYPE DECIMAL(10,3);

-- AlterTable
ALTER TABLE "public"."credits_usage" ALTER COLUMN "amount" SET DATA TYPE DECIMAL(10,3);
