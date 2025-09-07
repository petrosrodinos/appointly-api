/*
  Warnings:

  - You are about to drop the column `location` on the `bookings` table. All the data in the column will be lost.
  - Added the required column `location_type` to the `bookings` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."bookings" DROP COLUMN "location",
ADD COLUMN     "address" TEXT,
ADD COLUMN     "city" TEXT,
ADD COLUMN     "location_type" "public"."LocationType" NOT NULL;
