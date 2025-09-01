-- AlterEnum
ALTER TYPE "public"."AccountType" ADD VALUE 'EMPLOYEE';

-- DropForeignKey
ALTER TABLE "public"."accounts" DROP CONSTRAINT "accounts_user_uuid_fkey";

-- DropForeignKey
ALTER TABLE "public"."bookings" DROP CONSTRAINT "bookings_client_uuid_fkey";

-- DropForeignKey
ALTER TABLE "public"."bookings" DROP CONSTRAINT "bookings_provider_uuid_fkey";

-- DropForeignKey
ALTER TABLE "public"."bookings" DROP CONSTRAINT "bookings_service_uuid_fkey";

-- DropForeignKey
ALTER TABLE "public"."openning_hours" DROP CONSTRAINT "openning_hours_account_uuid_fkey";

-- DropForeignKey
ALTER TABLE "public"."openning_hours" DROP CONSTRAINT "openning_hours_service_uuid_fkey";

-- DropForeignKey
ALTER TABLE "public"."services" DROP CONSTRAINT "services_account_uuid_fkey";

-- AddForeignKey
ALTER TABLE "public"."accounts" ADD CONSTRAINT "accounts_user_uuid_fkey" FOREIGN KEY ("user_uuid") REFERENCES "public"."users"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."openning_hours" ADD CONSTRAINT "openning_hours_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."openning_hours" ADD CONSTRAINT "openning_hours_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."services" ADD CONSTRAINT "services_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "bookings_client_uuid_fkey" FOREIGN KEY ("client_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "bookings_provider_uuid_fkey" FOREIGN KEY ("provider_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "bookings_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
