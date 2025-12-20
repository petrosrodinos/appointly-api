/*
  Warnings:

  - Added the required column `end_at` to the `bookings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `start_at` to the `bookings` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."bookings" ADD COLUMN     "client_timezone" TEXT NOT NULL DEFAULT 'UTC',
ADD COLUMN     "end_at" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "provider_timezone" TEXT NOT NULL DEFAULT 'UTC',
ADD COLUMN     "start_at" TIMESTAMP(3) NOT NULL;
