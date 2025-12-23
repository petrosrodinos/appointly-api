-- CreateEnum
CREATE TYPE "DurationUnit" AS ENUM ('MINUTES', 'HOURS', 'DAYS', 'WEEKS', 'MONTHS', 'YEARS');

-- AlterTable
ALTER TABLE "services" ADD COLUMN     "duration_unit" "DurationUnit",
ADD COLUMN     "max_booking_date" TEXT,
ADD COLUMN     "require_confirmation" BOOLEAN NOT NULL DEFAULT false;
