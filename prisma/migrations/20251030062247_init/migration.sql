-- AlterTable
ALTER TABLE "public"."provider_analytics" ADD COLUMN     "last_analytics_updated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "last_ratings_updated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
