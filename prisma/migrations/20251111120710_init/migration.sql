/*
  Warnings:

  - You are about to alter the column `cost` on the `campaigns` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,3)`.

*/
-- AlterTable
ALTER TABLE "public"."campaigns" ALTER COLUMN "cost" DROP NOT NULL,
ALTER COLUMN "cost" SET DEFAULT 0,
ALTER COLUMN "cost" SET DATA TYPE DECIMAL(10,3);
