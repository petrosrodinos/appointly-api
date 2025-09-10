-- AlterTable
ALTER TABLE "public"."bookings" ADD COLUMN     "creator_type" "public"."AccountType" NOT NULL DEFAULT 'PROVIDER';
