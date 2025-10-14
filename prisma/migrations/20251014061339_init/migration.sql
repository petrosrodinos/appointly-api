/*
  Warnings:

  - You are about to drop the column `message_type` on the `chat_messages` table. All the data in the column will be lost.
  - You are about to drop the column `joined_at` on the `chat_participants` table. All the data in the column will be lost.
  - Added the required column `updated_at` to the `chat_participants` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "public"."chat_messages_message_type_idx";

-- AlterTable
ALTER TABLE "public"."chat_messages" DROP COLUMN "message_type",
ADD COLUMN     "type" "public"."ChatMessageType" NOT NULL DEFAULT 'MESSAGE';

-- AlterTable
ALTER TABLE "public"."chat_participants" DROP COLUMN "joined_at",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;
