/*
  Warnings:

  - You are about to drop the column `status_change_description` on the `bookings` table. All the data in the column will be lost.
  - You are about to drop the column `slots` on the `openning_hours` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."bookings" DROP COLUMN "status_change_description",
ADD COLUMN     "client_status_change_description" TEXT DEFAULT '',
ADD COLUMN     "provider_status_change_description" TEXT DEFAULT '';

-- AlterTable
ALTER TABLE "public"."openning_hours" DROP COLUMN "slots";

-- AlterTable
ALTER TABLE "public"."services" ALTER COLUMN "price" SET DEFAULT 0;
