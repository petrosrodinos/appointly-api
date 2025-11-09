-- AlterTable
ALTER TABLE "public"."accounts" ALTER COLUMN "credits" DROP NOT NULL,
ALTER COLUMN "credits" SET DEFAULT 0;
