-- DropForeignKey
ALTER TABLE "public"."bookings" DROP CONSTRAINT "bookings_service_uuid_fkey";

-- AlterTable
ALTER TABLE "public"."bookings" ALTER COLUMN "service_uuid" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "bookings_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;
