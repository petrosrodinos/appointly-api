/*
  Warnings:

  - The values [READ] on the enum `ChatMessageStatus` will be removed. If these variants are still used in the database, this will fail.
  - Made the column `provider_uuid` on table `chats` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "public"."ChatMessageStatus_new" AS ENUM ('SENT', 'DELIVERED', 'FAILED', 'DELETED');
ALTER TABLE "public"."chat_messages" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "public"."chat_messages" ALTER COLUMN "status" TYPE "public"."ChatMessageStatus_new" USING ("status"::text::"public"."ChatMessageStatus_new");
ALTER TYPE "public"."ChatMessageStatus" RENAME TO "ChatMessageStatus_old";
ALTER TYPE "public"."ChatMessageStatus_new" RENAME TO "ChatMessageStatus";
DROP TYPE "public"."ChatMessageStatus_old";
ALTER TABLE "public"."chat_messages" ALTER COLUMN "status" SET DEFAULT 'SENT';
COMMIT;

-- AlterTable
ALTER TABLE "public"."chats" ALTER COLUMN "provider_uuid" SET NOT NULL;
