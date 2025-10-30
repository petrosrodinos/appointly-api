-- CreateTable
CREATE TABLE "public"."provider_analytics" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "total_bookings" JSONB,
    "total_customers" JSONB,
    "total_revenue" JSONB,
    "average_booking_price" INTEGER,
    "average_booking_duration" INTEGER,
    "profile_views" INTEGER,
    "conversion_rate" INTEGER,
    "no_show_rate" INTEGER,
    "cancellation_rate" INTEGER,
    "most_booked_services" JSONB,
    "ratings_sentiment" TEXT,
    "analytics_sentiment" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "provider_analytics_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "provider_analytics_uuid_key" ON "public"."provider_analytics"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "provider_analytics_account_uuid_key" ON "public"."provider_analytics"("account_uuid");

-- CreateIndex
CREATE INDEX "provider_analytics_uuid_idx" ON "public"."provider_analytics"("uuid");

-- CreateIndex
CREATE INDEX "provider_analytics_account_uuid_idx" ON "public"."provider_analytics"("account_uuid");

-- AddForeignKey
ALTER TABLE "public"."provider_analytics" ADD CONSTRAINT "provider_analytics_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
