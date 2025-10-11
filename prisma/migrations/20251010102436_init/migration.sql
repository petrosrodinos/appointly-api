-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "public"."AuthRole" AS ENUM ('USER', 'ADMIN', 'SUPER_ADMIN', 'SUPPORT');

-- CreateEnum
CREATE TYPE "public"."AccountType" AS ENUM ('CLIENT', 'PROVIDER', 'EMPLOYEE', 'SUB_PROVIDER', 'CUSTOMER');

-- CreateEnum
CREATE TYPE "public"."LocationType" AS ENUM ('ONLINE', 'OFFICE', 'HOME');

-- CreateEnum
CREATE TYPE "public"."PaymentType" AS ENUM ('CASH', 'CARD', 'BANK_TRANSFER', 'ONLINE_PAYMENT');

-- CreateEnum
CREATE TYPE "public"."BookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'COMPLETED', 'REJECTED', 'PENDING_PAYMENT', 'PENDING_APPROVAL', 'CANCELLED', 'NO_SHOW');

-- CreateEnum
CREATE TYPE "public"."PaymentStatus" AS ENUM ('REQUIRES_PAYMENT', 'PENDING', 'SUCCEEDED', 'FAILED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "public"."CustomerTag" AS ENUM ('NEW', 'RETURNING', 'FAVORITE', 'FREQUENT_CANCELLER', 'FREQUENT_NO_SHOW', 'VIP', 'CHURNED', 'BLOCKED');

-- CreateEnum
CREATE TYPE "public"."NoteImportance" AS ENUM ('LOW', 'NORMAL', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "public"."NoteType" AS ENUM ('NOTE', 'SMS', 'REMINDER', 'COMPLAINT', 'PREFERENCES', 'FEEDBACK', 'OFFER', 'OTHER', 'MEDICAL_CONDITION', 'MEDICAL_TREATMENT', 'MEDICAL_PRESCRIPTION', 'MEDICAL_TEST', 'MEDICAL_RESULT', 'MEDICAL_DIAGNOSIS', 'MEDICAL_SURGERY', 'MEDICAL_RECOVERY');

-- CreateEnum
CREATE TYPE "public"."AnalyticsEventType" AS ENUM ('PROVIDER_PAGE_VIEW', 'BOOKING_PAGE_VIEW', 'BOOKING_STARTED');

-- CreateEnum
CREATE TYPE "public"."DocumentType" AS ENUM ('LOGO', 'BANNER', 'SERVICE_IMAGE', 'ACCOUNT_IMAGE', 'CERTIFICATE', 'NOTE_DOCUMENT');

-- CreateTable
CREATE TABLE "public"."users" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "password" TEXT NOT NULL,
    "role" "public"."AuthRole" NOT NULL DEFAULT 'USER',
    "email_verified" BOOLEAN NOT NULL DEFAULT false,
    "phone_verified" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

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
    "date_of_birth" TEXT,
    "gender" TEXT,
    "slug" TEXT,
    "category" TEXT,
    "title" TEXT,
    "description" TEXT,
    "logo_uuid" TEXT,
    "banner_uuid" TEXT,
    "country" TEXT,
    "city" TEXT,
    "address" TEXT,
    "area" TEXT,
    "zip_code" TEXT,
    "coordinates" JSONB,
    "timezone" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "stripe_account_id" TEXT,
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
    "service_uuid" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "openning_hours_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."closure_periods" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "service_uuid" TEXT,
    "date_from" TEXT NOT NULL,
    "date_to" TEXT,
    "time_from" TEXT,
    "time_to" TEXT,
    "description" TEXT,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "closure_periods_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."services" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "price" INTEGER NOT NULL DEFAULT 0,
    "slots" INTEGER NOT NULL DEFAULT 1,
    "duration" INTEGER NOT NULL DEFAULT 60,
    "location_types" "public"."LocationType"[],
    "payment_types" "public"."PaymentType"[],
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "stripe_product_id" TEXT,
    "stripe_price_id" TEXT,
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
    "start_time" TEXT NOT NULL,
    "end_time" TEXT NOT NULL,
    "status" "public"."BookingStatus" NOT NULL DEFAULT 'PENDING',
    "client_notes" TEXT,
    "provider_notes" TEXT,
    "price" INTEGER NOT NULL,
    "duration" INTEGER NOT NULL,
    "location_type" "public"."LocationType" NOT NULL,
    "payment_type" "public"."PaymentType" NOT NULL,
    "city" TEXT,
    "address" TEXT,
    "area" TEXT,
    "provider_status_change_description" TEXT DEFAULT '',
    "client_status_change_description" TEXT DEFAULT '',
    "creator_type" "public"."AccountType" NOT NULL DEFAULT 'PROVIDER',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "metadata" JSONB,

    CONSTRAINT "bookings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."payments" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "booking_uuid" TEXT NOT NULL,
    "provider_uuid" TEXT NOT NULL,
    "client_uuid" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "currency" TEXT NOT NULL,
    "platform_fee_amount" INTEGER,
    "stripe_fee_amount" INTEGER,
    "payout_amount" INTEGER,
    "status" "public"."PaymentStatus" NOT NULL DEFAULT 'REQUIRES_PAYMENT',
    "payment_method" "public"."PaymentType" NOT NULL DEFAULT 'ONLINE_PAYMENT',
    "stripe_session_id" TEXT,
    "stripe_payment_intent" TEXT,
    "stripe_charge_id" TEXT,
    "stripe_payment_url" TEXT,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "stripe_transfer_id" TEXT,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."customers" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "provider_uuid" TEXT NOT NULL,
    "client_uuid" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "tag" "public"."CustomerTag" DEFAULT 'NEW',

    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."customer_notes" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "provider_uuid" TEXT NOT NULL,
    "customer_uuid" TEXT NOT NULL,
    "title" TEXT,
    "content" TEXT NOT NULL,
    "pinned" BOOLEAN NOT NULL DEFAULT false,
    "private" BOOLEAN NOT NULL DEFAULT true,
    "type" "public"."NoteType" NOT NULL DEFAULT 'NOTE',
    "importance" "public"."NoteImportance" NOT NULL DEFAULT 'NORMAL',
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "customer_notes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ratings" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "provider_uuid" TEXT NOT NULL,
    "client_uuid" TEXT NOT NULL,
    "booking_uuid" TEXT NOT NULL,
    "service_uuid" TEXT,
    "punctuality" INTEGER NOT NULL DEFAULT 0,
    "friendliness" INTEGER NOT NULL DEFAULT 0,
    "professionalism" INTEGER NOT NULL DEFAULT 0,
    "experience" INTEGER NOT NULL DEFAULT 0,
    "trustworthiness" INTEGER NOT NULL DEFAULT 0,
    "total" INTEGER NOT NULL DEFAULT 0,
    "comment" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "response" TEXT,

    CONSTRAINT "ratings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."account_themes" (
    "id" TEXT NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "primary" TEXT,
    "secondary" TEXT,
    "background" TEXT,
    "foreground" TEXT,
    "muted" TEXT,
    "accent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "account_themes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."analytics_events" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "provider_uuid" TEXT NOT NULL,
    "service_uuid" TEXT,
    "booking_uuid" TEXT,
    "type" "public"."AnalyticsEventType" NOT NULL,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "analytics_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."documents" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "service_uuid" TEXT,
    "filename" TEXT NOT NULL,
    "mimetype" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "url" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "type" "public"."DocumentType" NOT NULL DEFAULT 'ACCOUNT_IMAGE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "customer_note_uuid" TEXT,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_uuid_key" ON "public"."users"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "public"."users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_phone_key" ON "public"."users"("phone");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "public"."users"("email");

-- CreateIndex
CREATE INDEX "users_phone_idx" ON "public"."users"("phone");

-- CreateIndex
CREATE INDEX "users_uuid_idx" ON "public"."users"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_uuid_key" ON "public"."accounts"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_user_uuid_key" ON "public"."accounts"("user_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_logo_uuid_key" ON "public"."accounts"("logo_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_banner_uuid_key" ON "public"."accounts"("banner_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_stripe_account_id_key" ON "public"."accounts"("stripe_account_id");

-- CreateIndex
CREATE INDEX "accounts_uuid_idx" ON "public"."accounts"("uuid");

-- CreateIndex
CREATE INDEX "accounts_user_uuid_idx" ON "public"."accounts"("user_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_user_uuid_account_type_key" ON "public"."accounts"("user_uuid", "account_type");

-- CreateIndex
CREATE UNIQUE INDEX "openning_hours_uuid_key" ON "public"."openning_hours"("uuid");

-- CreateIndex
CREATE INDEX "openning_hours_uuid_idx" ON "public"."openning_hours"("uuid");

-- CreateIndex
CREATE INDEX "openning_hours_account_uuid_idx" ON "public"."openning_hours"("account_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "closure_periods_uuid_key" ON "public"."closure_periods"("uuid");

-- CreateIndex
CREATE INDEX "closure_periods_uuid_idx" ON "public"."closure_periods"("uuid");

-- CreateIndex
CREATE INDEX "closure_periods_account_uuid_idx" ON "public"."closure_periods"("account_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "services_uuid_key" ON "public"."services"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "services_stripe_product_id_key" ON "public"."services"("stripe_product_id");

-- CreateIndex
CREATE UNIQUE INDEX "services_stripe_price_id_key" ON "public"."services"("stripe_price_id");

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
CREATE UNIQUE INDEX "payments_uuid_key" ON "public"."payments"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "payments_booking_uuid_key" ON "public"."payments"("booking_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "payments_stripe_session_id_key" ON "public"."payments"("stripe_session_id");

-- CreateIndex
CREATE UNIQUE INDEX "payments_stripe_payment_intent_key" ON "public"."payments"("stripe_payment_intent");

-- CreateIndex
CREATE UNIQUE INDEX "payments_stripe_charge_id_key" ON "public"."payments"("stripe_charge_id");

-- CreateIndex
CREATE UNIQUE INDEX "payments_stripe_payment_url_key" ON "public"."payments"("stripe_payment_url");

-- CreateIndex
CREATE UNIQUE INDEX "payments_stripe_transfer_id_key" ON "public"."payments"("stripe_transfer_id");

-- CreateIndex
CREATE INDEX "payments_booking_uuid_idx" ON "public"."payments"("booking_uuid");

-- CreateIndex
CREATE INDEX "payments_provider_uuid_idx" ON "public"."payments"("provider_uuid");

-- CreateIndex
CREATE INDEX "payments_client_uuid_idx" ON "public"."payments"("client_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "customers_uuid_key" ON "public"."customers"("uuid");

-- CreateIndex
CREATE INDEX "customers_provider_uuid_idx" ON "public"."customers"("provider_uuid");

-- CreateIndex
CREATE INDEX "customers_client_uuid_idx" ON "public"."customers"("client_uuid");

-- CreateIndex
CREATE INDEX "customers_uuid_idx" ON "public"."customers"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "customers_provider_uuid_client_uuid_key" ON "public"."customers"("provider_uuid", "client_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "customer_notes_uuid_key" ON "public"."customer_notes"("uuid");

-- CreateIndex
CREATE INDEX "customer_notes_provider_uuid_idx" ON "public"."customer_notes"("provider_uuid");

-- CreateIndex
CREATE INDEX "customer_notes_customer_uuid_idx" ON "public"."customer_notes"("customer_uuid");

-- CreateIndex
CREATE INDEX "customer_notes_uuid_idx" ON "public"."customer_notes"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "ratings_uuid_key" ON "public"."ratings"("uuid");

-- CreateIndex
CREATE INDEX "ratings_uuid_idx" ON "public"."ratings"("uuid");

-- CreateIndex
CREATE INDEX "ratings_provider_uuid_idx" ON "public"."ratings"("provider_uuid");

-- CreateIndex
CREATE INDEX "ratings_booking_uuid_idx" ON "public"."ratings"("booking_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "account_themes_uuid_key" ON "public"."account_themes"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "account_themes_account_uuid_key" ON "public"."account_themes"("account_uuid");

-- CreateIndex
CREATE INDEX "account_themes_account_uuid_idx" ON "public"."account_themes"("account_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "analytics_events_uuid_key" ON "public"."analytics_events"("uuid");

-- CreateIndex
CREATE INDEX "analytics_events_uuid_idx" ON "public"."analytics_events"("uuid");

-- CreateIndex
CREATE INDEX "analytics_events_provider_uuid_idx" ON "public"."analytics_events"("provider_uuid");

-- CreateIndex
CREATE INDEX "analytics_events_service_uuid_idx" ON "public"."analytics_events"("service_uuid");

-- CreateIndex
CREATE INDEX "analytics_events_type_idx" ON "public"."analytics_events"("type");

-- CreateIndex
CREATE UNIQUE INDEX "documents_uuid_key" ON "public"."documents"("uuid");

-- CreateIndex
CREATE INDEX "documents_account_uuid_idx" ON "public"."documents"("account_uuid");

-- CreateIndex
CREATE INDEX "documents_service_uuid_idx" ON "public"."documents"("service_uuid");

-- AddForeignKey
ALTER TABLE "public"."accounts" ADD CONSTRAINT "accounts_banner_uuid_fkey" FOREIGN KEY ("banner_uuid") REFERENCES "public"."documents"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."accounts" ADD CONSTRAINT "accounts_logo_uuid_fkey" FOREIGN KEY ("logo_uuid") REFERENCES "public"."documents"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."accounts" ADD CONSTRAINT "accounts_user_uuid_fkey" FOREIGN KEY ("user_uuid") REFERENCES "public"."users"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."openning_hours" ADD CONSTRAINT "openning_hours_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."openning_hours" ADD CONSTRAINT "openning_hours_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."closure_periods" ADD CONSTRAINT "closure_periods_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."closure_periods" ADD CONSTRAINT "closure_periods_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."services" ADD CONSTRAINT "services_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "bookings_client_uuid_fkey" FOREIGN KEY ("client_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "bookings_provider_uuid_fkey" FOREIGN KEY ("provider_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "bookings_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payments" ADD CONSTRAINT "payments_booking_uuid_fkey" FOREIGN KEY ("booking_uuid") REFERENCES "public"."bookings"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payments" ADD CONSTRAINT "payments_client_uuid_fkey" FOREIGN KEY ("client_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payments" ADD CONSTRAINT "payments_provider_uuid_fkey" FOREIGN KEY ("provider_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."customers" ADD CONSTRAINT "customers_client_uuid_fkey" FOREIGN KEY ("client_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."customers" ADD CONSTRAINT "customers_provider_uuid_fkey" FOREIGN KEY ("provider_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."customer_notes" ADD CONSTRAINT "customer_notes_customer_uuid_fkey" FOREIGN KEY ("customer_uuid") REFERENCES "public"."customers"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."customer_notes" ADD CONSTRAINT "customer_notes_provider_uuid_fkey" FOREIGN KEY ("provider_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ratings" ADD CONSTRAINT "ratings_booking_uuid_fkey" FOREIGN KEY ("booking_uuid") REFERENCES "public"."bookings"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ratings" ADD CONSTRAINT "ratings_client_uuid_fkey" FOREIGN KEY ("client_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ratings" ADD CONSTRAINT "ratings_provider_uuid_fkey" FOREIGN KEY ("provider_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ratings" ADD CONSTRAINT "ratings_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."account_themes" ADD CONSTRAINT "account_themes_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."analytics_events" ADD CONSTRAINT "analytics_events_booking_uuid_fkey" FOREIGN KEY ("booking_uuid") REFERENCES "public"."bookings"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."analytics_events" ADD CONSTRAINT "analytics_events_provider_uuid_fkey" FOREIGN KEY ("provider_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."analytics_events" ADD CONSTRAINT "analytics_events_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."documents" ADD CONSTRAINT "documents_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."documents" ADD CONSTRAINT "documents_customer_note_uuid_fkey" FOREIGN KEY ("customer_note_uuid") REFERENCES "public"."customer_notes"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."documents" ADD CONSTRAINT "documents_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

