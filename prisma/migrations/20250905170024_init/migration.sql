/*
  Warnings:

  - Added the required column `duration` to the `bookings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `location` to the `bookings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `payment_type` to the `bookings` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."bookings" ADD COLUMN     "duration" INTEGER NOT NULL,
ADD COLUMN     "location" "public"."LocationType" NOT NULL,
ADD COLUMN     "payment_type" "public"."PaymentType" NOT NULL;
