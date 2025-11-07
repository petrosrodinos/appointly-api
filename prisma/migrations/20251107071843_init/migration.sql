-- DropForeignKey
ALTER TABLE "public"."ratings" DROP CONSTRAINT "ratings_service_uuid_fkey";

-- AlterTable
ALTER TABLE "public"."provider_analytics" ADD COLUMN     "ratings_landing_sentiment" TEXT;

-- AddForeignKey
ALTER TABLE "public"."ratings" ADD CONSTRAINT "ratings_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;
