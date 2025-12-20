-- AlterTable
ALTER TABLE "public"."bookings" ALTER COLUMN "end_at" DROP NOT NULL,
ALTER COLUMN "start_at" DROP NOT NULL;
