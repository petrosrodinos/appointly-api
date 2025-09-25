-- DropForeignKey
ALTER TABLE "public"."accounts" DROP CONSTRAINT "accounts_banner_uuid_fkey";

-- DropForeignKey
ALTER TABLE "public"."accounts" DROP CONSTRAINT "accounts_logo_uuid_fkey";

-- AddForeignKey
ALTER TABLE "public"."accounts" ADD CONSTRAINT "accounts_logo_uuid_fkey" FOREIGN KEY ("logo_uuid") REFERENCES "public"."documents"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."accounts" ADD CONSTRAINT "accounts_banner_uuid_fkey" FOREIGN KEY ("banner_uuid") REFERENCES "public"."documents"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;
