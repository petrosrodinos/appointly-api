-- CreateEnum
CREATE TYPE "public"."PaymentStatus" AS ENUM ('REQUIRES_PAYMENT', 'PENDING', 'SUCCEEDED', 'FAILED', 'REFUNDED');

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
    "stripe_session_id" TEXT,
    "stripe_payment_intent" TEXT,
    "stripe_charge_id" TEXT,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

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
CREATE INDEX "payments_booking_uuid_idx" ON "public"."payments"("booking_uuid");

-- CreateIndex
CREATE INDEX "payments_provider_uuid_idx" ON "public"."payments"("provider_uuid");

-- CreateIndex
CREATE INDEX "payments_client_uuid_idx" ON "public"."payments"("client_uuid");

-- AddForeignKey
ALTER TABLE "public"."payments" ADD CONSTRAINT "payments_booking_uuid_fkey" FOREIGN KEY ("booking_uuid") REFERENCES "public"."bookings"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payments" ADD CONSTRAINT "payments_provider_uuid_fkey" FOREIGN KEY ("provider_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payments" ADD CONSTRAINT "payments_client_uuid_fkey" FOREIGN KEY ("client_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
