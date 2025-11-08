/*
  Warnings:

  - You are about to alter the column `price` on the `bookings` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.

*/
-- AlterTable
ALTER TABLE "public"."bookings" ALTER COLUMN "price" SET DATA TYPE DECIMAL(10,2);
