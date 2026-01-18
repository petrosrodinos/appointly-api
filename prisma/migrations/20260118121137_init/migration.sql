/*
  Warnings:

  - A unique constraint covering the columns `[client_uuid]` on the table `customers` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "customers" DROP CONSTRAINT "customers_client_uuid_fkey";

-- CreateIndex
CREATE UNIQUE INDEX "customers_client_uuid_key" ON "customers"("client_uuid");

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_client_uuid_fkey" FOREIGN KEY ("client_uuid") REFERENCES "accounts"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;
