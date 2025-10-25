/*
  Warnings:

  - The values [PROVIDER_CAMPAIGN_PAGE_VIEW] on the enum `AnalyticsEventType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "public"."AnalyticsEventType_new" AS ENUM ('PROVIDER_PAGE_VIEW', 'CAMPAIGN_PROVIDER_PAGE_VIEW', 'BOOKING_PAGE_VIEW', 'BOOKING_STARTED', 'EMAIL_OPENED', 'CAMPAIGN_EMAIL_OPENED');
ALTER TABLE "public"."analytics_events" ALTER COLUMN "type" TYPE "public"."AnalyticsEventType_new" USING ("type"::text::"public"."AnalyticsEventType_new");
ALTER TYPE "public"."AnalyticsEventType" RENAME TO "AnalyticsEventType_old";
ALTER TYPE "public"."AnalyticsEventType_new" RENAME TO "AnalyticsEventType";
DROP TYPE "public"."AnalyticsEventType_old";
COMMIT;
