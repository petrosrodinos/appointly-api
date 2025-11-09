/*
  Warnings:

  - The values [REVIEW] on the enum `CreditsUsageContext` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "public"."CreditsUsageContext_new" AS ENUM ('OTHER', 'CAMPAIGN', 'RATING', 'FAQ', 'CHAT');
ALTER TABLE "public"."credits_usage" ALTER COLUMN "context" DROP DEFAULT;
ALTER TABLE "public"."credits_usage" ALTER COLUMN "context" TYPE "public"."CreditsUsageContext_new" USING ("context"::text::"public"."CreditsUsageContext_new");
ALTER TYPE "public"."CreditsUsageContext" RENAME TO "CreditsUsageContext_old";
ALTER TYPE "public"."CreditsUsageContext_new" RENAME TO "CreditsUsageContext";
DROP TYPE "public"."CreditsUsageContext_old";
ALTER TABLE "public"."credits_usage" ALTER COLUMN "context" SET DEFAULT 'OTHER';
COMMIT;
