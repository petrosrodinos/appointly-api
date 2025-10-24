/*
  Warnings:

  - The values [DRAFT,CANCELLED,FAILED] on the enum `CampaignStatus` will be removed. If these variants are still used in the database, this will fail.
  - The values [BIRTHDAY,ANNIVERSARY] on the enum `CampaignType` will be removed. If these variants are still used in the database, this will fail.

*/
-- CreateEnum
CREATE TYPE "public"."MessageChannel" AS ENUM ('EMAIL', 'SMS', 'PUSH_NOTIFICATION', 'IN_APP_NOTIFICATION', 'WHATSAPP');

-- AlterEnum
BEGIN;
CREATE TYPE "public"."CampaignStatus_new" AS ENUM ('SCHEDULED', 'SENDING', 'ACTIVE', 'COMPLETED');
ALTER TABLE "public"."campaigns" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "public"."campaigns" ALTER COLUMN "status" TYPE "public"."CampaignStatus_new" USING ("status"::text::"public"."CampaignStatus_new");
ALTER TYPE "public"."CampaignStatus" RENAME TO "CampaignStatus_old";
ALTER TYPE "public"."CampaignStatus_new" RENAME TO "CampaignStatus";
DROP TYPE "public"."CampaignStatus_old";
ALTER TABLE "public"."campaigns" ALTER COLUMN "status" SET DEFAULT 'SCHEDULED';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "public"."CampaignType_new" AS ENUM ('CUSTOM', 'OFFER', 'HOLIDAY', 'REENGAGEMENT', 'FEEDBACK_REQUEST', 'SYSTEM_ANNOUNCEMENT');
ALTER TABLE "public"."campaigns" ALTER COLUMN "type" DROP DEFAULT;
ALTER TABLE "public"."campaigns" ALTER COLUMN "type" TYPE "public"."CampaignType_new" USING ("type"::text::"public"."CampaignType_new");
ALTER TYPE "public"."CampaignType" RENAME TO "CampaignType_old";
ALTER TYPE "public"."CampaignType_new" RENAME TO "CampaignType";
DROP TYPE "public"."CampaignType_old";
ALTER TABLE "public"."campaigns" ALTER COLUMN "type" SET DEFAULT 'CUSTOM';
COMMIT;

-- AlterTable
ALTER TABLE "public"."campaigns" ADD COLUMN     "enabled" BOOLEAN NOT NULL DEFAULT true,
ALTER COLUMN "status" SET DEFAULT 'SCHEDULED';

-- CreateTable
CREATE TABLE "public"."message_templates" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "campaign_uuid" TEXT,
    "channel" "public"."MessageChannel" NOT NULL,
    "subject" TEXT,
    "text_content" TEXT,
    "html_content" TEXT,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "message_templates_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "message_templates_uuid_key" ON "public"."message_templates"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "message_templates_campaign_uuid_key" ON "public"."message_templates"("campaign_uuid");

-- CreateIndex
CREATE INDEX "message_templates_uuid_idx" ON "public"."message_templates"("uuid");

-- CreateIndex
CREATE INDEX "message_templates_account_uuid_idx" ON "public"."message_templates"("account_uuid");

-- CreateIndex
CREATE INDEX "message_templates_campaign_uuid_idx" ON "public"."message_templates"("campaign_uuid");

-- AddForeignKey
ALTER TABLE "public"."message_templates" ADD CONSTRAINT "message_templates_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."message_templates" ADD CONSTRAINT "message_templates_campaign_uuid_fkey" FOREIGN KEY ("campaign_uuid") REFERENCES "public"."campaigns"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
