-- AlterTable
ALTER TABLE "public"."users" ALTER COLUMN "role" SET DEFAULT 'USER';

-- CreateTable
CREATE TABLE "public"."customers" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "provider_uuid" TEXT NOT NULL,
    "client_uuid" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "customers_uuid_key" ON "public"."customers"("uuid");

-- CreateIndex
CREATE INDEX "customers_provider_uuid_idx" ON "public"."customers"("provider_uuid");

-- CreateIndex
CREATE INDEX "customers_client_uuid_idx" ON "public"."customers"("client_uuid");

-- CreateIndex
CREATE INDEX "customers_uuid_idx" ON "public"."customers"("uuid");

-- AddForeignKey
ALTER TABLE "public"."customers" ADD CONSTRAINT "customers_provider_uuid_fkey" FOREIGN KEY ("provider_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."customers" ADD CONSTRAINT "customers_client_uuid_fkey" FOREIGN KEY ("client_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
