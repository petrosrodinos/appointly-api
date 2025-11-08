/*
  Warnings:

  - You are about to alter the column `price` on the `bookings` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.

*/
-- AlterTable
ALTER TABLE "public"."bookings" ALTER COLUMN "price" SET DATA TYPE INTEGER;
