-- DropForeignKey
ALTER TABLE "customers" DROP CONSTRAINT "customers_client_uuid_fkey";

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_client_uuid_fkey" FOREIGN KEY ("client_uuid") REFERENCES "accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
