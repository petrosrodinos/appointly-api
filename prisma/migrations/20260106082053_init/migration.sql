-- AlterTable
ALTER TABLE "bookings" ADD COLUMN     "promotion_code_uuid" TEXT;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_promotion_code_uuid_fkey" FOREIGN KEY ("promotion_code_uuid") REFERENCES "promotion_codes"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;
