/*
  Warnings:

  - The values [SCHEDULED,ACTIVE] on the enum `CampaignStatus` will be removed. If these variants are still used in the database, this will fail.
  - The `channel` column on the `campaigns` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `text_content` on the `message_templates` table. All the data in the column will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "public"."CampaignStatus_new" AS ENUM ('SENDING', 'COMPLETED');
ALTER TABLE "public"."campaigns" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "public"."campaigns" ALTER COLUMN "status" TYPE "public"."CampaignStatus_new" USING ("status"::text::"public"."CampaignStatus_new");
ALTER TYPE "public"."CampaignStatus" RENAME TO "CampaignStatus_old";
ALTER TYPE "public"."CampaignStatus_new" RENAME TO "CampaignStatus";
DROP TYPE "public"."CampaignStatus_old";
ALTER TABLE "public"."campaigns" ALTER COLUMN "status" SET DEFAULT 'SENDING';
COMMIT;

-- AlterEnum
ALTER TYPE "public"."ChatMessageType" ADD VALUE 'WHATSAPP';

-- AlterTable
ALTER TABLE "public"."campaigns" DROP COLUMN "channel",
ADD COLUMN     "channel" "public"."MessageChannel" NOT NULL DEFAULT 'EMAIL',
ALTER COLUMN "status" SET DEFAULT 'SENDING';

-- AlterTable
ALTER TABLE "public"."message_templates" DROP COLUMN "text_content",
ADD COLUMN     "content" TEXT;

-- DropEnum
DROP TYPE "public"."CampaignChannel";
