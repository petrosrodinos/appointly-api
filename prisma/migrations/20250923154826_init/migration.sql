-- AlterTable
ALTER TABLE "public"."closure_periods" ADD COLUMN     "enabled" BOOLEAN NOT NULL DEFAULT true,
ALTER COLUMN "description" DROP NOT NULL;
