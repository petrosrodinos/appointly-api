-- AlterTable
ALTER TABLE "public"."users" ALTER COLUMN "phone_country_code" DROP NOT NULL,
ALTER COLUMN "phone_country_code" SET DEFAULT '';
