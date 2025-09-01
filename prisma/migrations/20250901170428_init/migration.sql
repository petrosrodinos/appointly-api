-- CreateEnum
CREATE TYPE "public"."AccountType" AS ENUM ('CLIENT', 'PROVIDER');

-- CreateEnum
CREATE TYPE "public"."LocationType" AS ENUM ('ONLINE', 'OFFICE', 'HOME');

-- CreateEnum
CREATE TYPE "public"."PaymentType" AS ENUM ('CASH', 'CARD');

-- CreateEnum
CREATE TYPE "public"."BookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'COMPLETED', 'REJECTED', 'PENDING_PAYMENT', 'PENDING_APPROVAL', 'CANCELLED', 'NO_SHOW');

-- AlterTable
ALTER TABLE "public"."users" ADD COLUMN     "email_verified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "phone_verified" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "public"."accounts" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "user_uuid" TEXT NOT NULL,
    "first_name" TEXT,
    "last_name" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "account_type" "public"."AccountType" NOT NULL,
    "category" TEXT,
    "title" TEXT,
    "description" TEXT,
    "logo" TEXT,
    "banner" TEXT,
    "country" TEXT,
    "city" TEXT,
    "address" TEXT,
    "zip_code" TEXT,
    "coordinates" JSONB,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."openning_hours" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "open_time" TEXT NOT NULL,
    "close_time" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "slots" INTEGER,
    "service_uuid" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "openning_hours_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."services" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "slots" INTEGER,
    "location_types" "public"."LocationType"[],
    "payment_types" "public"."PaymentType"[],
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "stripe_product_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "services_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."bookings" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "service_uuid" TEXT NOT NULL,
    "provider_uuid" TEXT NOT NULL,
    "client_uuid" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "time" TEXT NOT NULL,
    "status" "public"."BookingStatus" NOT NULL DEFAULT 'PENDING',
    "client_notes" TEXT,
    "provider_notes" TEXT,
    "price" INTEGER NOT NULL,
    "meta" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bookings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "accounts_uuid_key" ON "public"."accounts"("uuid");

-- CreateIndex
CREATE INDEX "accounts_uuid_idx" ON "public"."accounts"("uuid");

-- CreateIndex
CREATE INDEX "accounts_user_uuid_idx" ON "public"."accounts"("user_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "openning_hours_uuid_key" ON "public"."openning_hours"("uuid");

-- CreateIndex
CREATE INDEX "openning_hours_uuid_idx" ON "public"."openning_hours"("uuid");

-- CreateIndex
CREATE INDEX "openning_hours_account_uuid_idx" ON "public"."openning_hours"("account_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "services_uuid_key" ON "public"."services"("uuid");

-- CreateIndex
CREATE INDEX "services_uuid_idx" ON "public"."services"("uuid");

-- CreateIndex
CREATE INDEX "services_account_uuid_idx" ON "public"."services"("account_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "bookings_uuid_key" ON "public"."bookings"("uuid");

-- CreateIndex
CREATE INDEX "bookings_uuid_idx" ON "public"."bookings"("uuid");

-- CreateIndex
CREATE INDEX "bookings_provider_uuid_idx" ON "public"."bookings"("provider_uuid");

-- CreateIndex
CREATE INDEX "bookings_service_uuid_idx" ON "public"."bookings"("service_uuid");

-- CreateIndex
CREATE INDEX "bookings_client_uuid_idx" ON "public"."bookings"("client_uuid");

-- AddForeignKey
ALTER TABLE "public"."accounts" ADD CONSTRAINT "accounts_user_uuid_fkey" FOREIGN KEY ("user_uuid") REFERENCES "public"."users"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."openning_hours" ADD CONSTRAINT "openning_hours_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."openning_hours" ADD CONSTRAINT "openning_hours_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."services" ADD CONSTRAINT "services_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "bookings_client_uuid_fkey" FOREIGN KEY ("client_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "bookings_provider_uuid_fkey" FOREIGN KEY ("provider_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "bookings_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;
