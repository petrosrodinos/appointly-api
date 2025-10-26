-- AlterTable
ALTER TABLE "public"."bookings" ADD COLUMN     "confirmation_message_channel" "public"."MessageChannel" NOT NULL DEFAULT 'EMAIL';
