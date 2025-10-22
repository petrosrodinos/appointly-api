-- CreateEnum
CREATE TYPE "public"."CampaignType" AS ENUM ('CUSTOM', 'OFFER', 'HOLIDAY', 'BIRTHDAY', 'ANNIVERSARY', 'REENGAGEMENT', 'FEEDBACK_REQUEST', 'SYSTEM_ANNOUNCEMENT');

-- CreateEnum
CREATE TYPE "public"."CampaignChannel" AS ENUM ('EMAIL', 'SMS', 'PUSH_NOTIFICATION', 'IN_APP_NOTIFICATION');

-- CreateEnum
CREATE TYPE "public"."CampaignStatus" AS ENUM ('DRAFT', 'SCHEDULED', 'SENDING', 'ACTIVE', 'COMPLETED', 'CANCELLED', 'FAILED');

-- CreateEnum
CREATE TYPE "public"."SegmentType" AS ENUM ('CUSTOM', 'FREQUENT_CUSTOMERS', 'HIGH_RATING', 'LOW_RATING', 'RECENT_CUSTOMERS', 'INACTIVE_CUSTOMERS', 'TOP_SPENDERS', 'NEW_CUSTOMERS', 'VIP_CUSTOMERS', 'CHURN_RISK');

-- AlterTable
ALTER TABLE "public"."analytics_events" ADD COLUMN     "campaign_uuid" TEXT;

-- CreateTable
CREATE TABLE "public"."campaigns" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "service_uuid" TEXT,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" "public"."CampaignType" NOT NULL DEFAULT 'CUSTOM',
    "channel" "public"."CampaignChannel" NOT NULL DEFAULT 'EMAIL',
    "status" "public"."CampaignStatus" NOT NULL DEFAULT 'DRAFT',
    "segment_type" "public"."SegmentType" NOT NULL DEFAULT 'CUSTOM',
    "filters" JSONB,
    "subject" TEXT,
    "message" TEXT,
    "html_content" TEXT,
    "send_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "recurring" BOOLEAN NOT NULL DEFAULT false,
    "recurring_rule" TEXT,
    "sent_count" INTEGER NOT NULL DEFAULT 0,
    "delivered_count" INTEGER NOT NULL DEFAULT 0,
    "opened_count" INTEGER NOT NULL DEFAULT 0,
    "clicked_count" INTEGER NOT NULL DEFAULT 0,
    "failed_count" INTEGER NOT NULL DEFAULT 0,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "campaigns_uuid_key" ON "public"."campaigns"("uuid");

-- CreateIndex
CREATE INDEX "campaigns_uuid_idx" ON "public"."campaigns"("uuid");

-- CreateIndex
CREATE INDEX "campaigns_account_uuid_idx" ON "public"."campaigns"("account_uuid");

-- AddForeignKey
ALTER TABLE "public"."campaigns" ADD CONSTRAINT "campaigns_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."campaigns" ADD CONSTRAINT "campaigns_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."analytics_events" ADD CONSTRAINT "analytics_events_campaign_uuid_fkey" FOREIGN KEY ("campaign_uuid") REFERENCES "public"."campaigns"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
