/*
  Warnings:

  - You are about to drop the `credits` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."credits" DROP CONSTRAINT "credits_account_uuid_fkey";

-- AlterTable
ALTER TABLE "public"."accounts" ADD COLUMN     "credits" INTEGER NOT NULL DEFAULT 0;

-- DropTable
DROP TABLE "public"."credits";
