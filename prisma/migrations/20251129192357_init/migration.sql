-- CreateEnum
CREATE TYPE "public"."AuthRole" AS ENUM ('USER', 'ADMIN', 'SUPER_ADMIN');

-- CreateEnum
CREATE TYPE "public"."AccountType" AS ENUM ('CLIENT', 'PROVIDER', 'EMPLOYEE', 'SUB_PROVIDER', 'CUSTOMER', 'SUPPORT');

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
CREATE TYPE "public"."AnalyticsEventType" AS ENUM ('PROVIDER_PAGE_VIEW', 'CAMPAIGN_PROVIDER_PAGE_VIEW', 'BOOKING_PAGE_VIEW', 'BOOKING_STARTED', 'EMAIL_OPENED', 'CAMPAIGN_EMAIL_OPENED');

-- CreateEnum
CREATE TYPE "public"."DocumentType" AS ENUM ('LOGO', 'BANNER', 'SERVICE_IMAGE', 'ACCOUNT_IMAGE', 'CERTIFICATE', 'NOTE_DOCUMENT', 'CHAT_MESSAGE_DOCUMENT', 'HELPER_DOCUMENT');

-- CreateEnum
CREATE TYPE "public"."ChatType" AS ENUM ('DIRECT', 'GROUP', 'SYSTEM');

-- CreateEnum
CREATE TYPE "public"."ChatParticipantRole" AS ENUM ('OWNER', 'MEMBER', 'ASSISTANT', 'SUPPORT');

-- CreateEnum
CREATE TYPE "public"."ChatMessageType" AS ENUM ('MESSAGE', 'DOCUMENT', 'EMAIL', 'SMS', 'WHATSAPP', 'AUTO_RESPONSE', 'CALL');

-- CreateEnum
CREATE TYPE "public"."ChatMessageStatus" AS ENUM ('SENT', 'DELIVERED', 'FAILED', 'DELETED');

-- CreateEnum
CREATE TYPE "public"."MessageChannel" AS ENUM ('EMAIL', 'SMS', 'PUSH_NOTIFICATION', 'IN_APP_NOTIFICATION', 'WHATSAPP', 'CALL');

-- CreateEnum
CREATE TYPE "public"."CampaignType" AS ENUM ('CUSTOM', 'OFFER', 'HOLIDAY', 'REENGAGEMENT', 'FEEDBACK_REQUEST', 'SYSTEM_ANNOUNCEMENT');

-- CreateEnum
CREATE TYPE "public"."CampaignStatus" AS ENUM ('DRAFT', 'SENDING', 'COMPLETED', 'SCHEDULED');

-- CreateEnum
CREATE TYPE "public"."SegmentType" AS ENUM ('ALL', 'CUSTOM', 'FREQUENT_CUSTOMERS', 'HIGH_RATING', 'LOW_RATING', 'NO_RATING', 'RECENT_CUSTOMERS', 'INACTIVE_CUSTOMERS', 'TOP_SPENDERS', 'NEW_CUSTOMERS', 'VIP_CUSTOMERS', 'CHURN_RISK');

-- CreateEnum
CREATE TYPE "public"."AutomatedMessageContext" AS ENUM ('BOOKING_CONFIRMATION', 'BOOKING_REMINDER', 'BOOKING_COMPLETED', 'BOOKING_CANCELLED', 'BOOKING_NO_SHOW', 'BOOKING_PENDING', 'BOOKING_REJECTED', 'BOOKING_PENDING_PAYMENT', 'BOOKING_PENDING_APPROVAL', 'CUSTOMER_BIRTHDAY', 'CUSTOMER_ANNIVERSARY');

-- CreateEnum
CREATE TYPE "public"."AutomatedMessageSendAt" AS ENUM ('IMMEDIATELY');

-- CreateEnum
CREATE TYPE "public"."PaymentContext" AS ENUM ('BOOKING', 'PLATFORM_FEE', 'CREDITS', 'SUBSCRIPTION', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."CreditsUsageType" AS ENUM ('AI', 'SMS', 'EMAIL', 'CALL');

-- CreateEnum
CREATE TYPE "public"."CreditsUsageContext" AS ENUM ('OTHER', 'CAMPAIGN', 'RATING', 'FAQ', 'CHAT', 'AUTOMATED_MESSAGE');

-- CreateTable
CREATE TABLE "public"."users" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "phone_country_code" TEXT DEFAULT '',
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
    "phone_country_code" TEXT DEFAULT '+30',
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
    "stripe_customer_id" TEXT,
    "stripe_payment_method_id" TEXT,
    "credits" DECIMAL(10,3) DEFAULT 0,
    "metadata" JSONB,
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
CREATE TABLE "public"."coupons" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "stripe_coupon_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "coupons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."service_coupons" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "service_uuid" TEXT NOT NULL,
    "coupon_uuid" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "service_coupons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."promotion_codes" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "coupon_uuid" TEXT NOT NULL,
    "stripe_promotion_code_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "promotion_codes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."bookings" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "service_uuid" TEXT,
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
    "confirmation_message_channel" "public"."MessageChannel" NOT NULL DEFAULT 'EMAIL',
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
    "booking_uuid" TEXT,
    "provider_uuid" TEXT NOT NULL,
    "client_uuid" TEXT,
    "payment_context" "public"."PaymentContext" NOT NULL DEFAULT 'BOOKING',
    "amount" INTEGER NOT NULL,
    "currency" TEXT DEFAULT 'eur',
    "platform_fee_amount" INTEGER DEFAULT 0,
    "stripe_fee_amount" INTEGER DEFAULT 0,
    "payout_amount" INTEGER DEFAULT 0,
    "total_fee_amount" INTEGER DEFAULT 0,
    "net_amount" INTEGER DEFAULT 0,
    "status" "public"."PaymentStatus" NOT NULL DEFAULT 'REQUIRES_PAYMENT',
    "payment_method" "public"."PaymentType" NOT NULL DEFAULT 'ONLINE_PAYMENT',
    "message" TEXT DEFAULT '',
    "stripe_session_id" TEXT,
    "stripe_payment_intent" TEXT,
    "stripe_charge_id" TEXT,
    "stripe_payment_url" TEXT,
    "stripe_transfer_id" TEXT,
    "stripe_receipt_url" TEXT,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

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
    "response" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ratings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."chats" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "title" TEXT,
    "type" "public"."ChatType" NOT NULL DEFAULT 'DIRECT',
    "provider_uuid" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."chat_participants" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "chat_uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "customer_uuid" TEXT,
    "role" "public"."ChatParticipantRole" NOT NULL DEFAULT 'MEMBER',
    "last_read_at" TIMESTAMP(3),
    "notifications" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chat_participants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."chat_messages" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "chat_uuid" TEXT NOT NULL,
    "sender_uuid" TEXT NOT NULL,
    "content" TEXT,
    "type" "public"."ChatMessageType" NOT NULL DEFAULT 'MESSAGE',
    "status" "public"."ChatMessageStatus" NOT NULL DEFAULT 'SENT',
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chat_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."campaigns" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "service_uuid" TEXT,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "cost" DECIMAL(10,3) DEFAULT 0,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "type" "public"."CampaignType" NOT NULL DEFAULT 'CUSTOM',
    "channel" "public"."MessageChannel" NOT NULL DEFAULT 'EMAIL',
    "status" "public"."CampaignStatus" NOT NULL DEFAULT 'DRAFT',
    "segment_type" "public"."SegmentType" NOT NULL DEFAULT 'ALL',
    "filters" JSONB,
    "send_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "recurring" BOOLEAN NOT NULL DEFAULT false,
    "recurring_rule" TEXT,
    "to_sent_count" INTEGER NOT NULL DEFAULT 0,
    "sent_count" INTEGER NOT NULL DEFAULT 0,
    "delivered_count" INTEGER NOT NULL DEFAULT 0,
    "opened_count" INTEGER NOT NULL DEFAULT 0,
    "clicked_count" INTEGER NOT NULL DEFAULT 0,
    "failed_count" INTEGER NOT NULL DEFAULT 0,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."message_templates" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "campaign_uuid" TEXT,
    "name" TEXT,
    "channel" "public"."MessageChannel" NOT NULL,
    "subject" TEXT,
    "content" TEXT NOT NULL,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "message_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."automated_messages" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "message_template_uuid" TEXT NOT NULL,
    "channel" "public"."MessageChannel" NOT NULL,
    "context" "public"."AutomatedMessageContext" NOT NULL,
    "send_at" "public"."AutomatedMessageSendAt",
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "automated_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."helper_documents" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "document_uuid" TEXT NOT NULL,
    "raw_text" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "helper_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."faqs" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "faqs_pkey" PRIMARY KEY ("id")
);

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
    "ratings_landing_sentiment" TEXT,
    "analytics_sentiment" TEXT,
    "last_ratings_updated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_analytics_updated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "provider_analytics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."credits_usage" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "amount" DECIMAL(10,3) NOT NULL,
    "type" "public"."CreditsUsageType" NOT NULL DEFAULT 'AI',
    "context" "public"."CreditsUsageContext" NOT NULL DEFAULT 'OTHER',
    "tokens" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "credits_usage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."voices" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "name" TEXT DEFAULT '',
    "voice_id" TEXT,
    "custom" BOOLEAN NOT NULL DEFAULT false,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "voices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."account_themes" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "primary" TEXT,
    "secondary" TEXT,
    "background" TEXT,
    "foreground" TEXT,
    "muted" TEXT,
    "accent" TEXT,
    "font_family" TEXT,
    "font_size" TEXT,
    "line_height" TEXT,
    "letter_spacing" TEXT,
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
    "campaign_uuid" TEXT,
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
    "chat_message_uuid" TEXT,
    "helper_document_uuid" TEXT,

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
CREATE UNIQUE INDEX "users_email_role_key" ON "public"."users"("email", "role");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_uuid_key" ON "public"."accounts"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_slug_key" ON "public"."accounts"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_logo_uuid_key" ON "public"."accounts"("logo_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_banner_uuid_key" ON "public"."accounts"("banner_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_stripe_account_id_key" ON "public"."accounts"("stripe_account_id");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_stripe_customer_id_key" ON "public"."accounts"("stripe_customer_id");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_stripe_payment_method_id_key" ON "public"."accounts"("stripe_payment_method_id");

-- CreateIndex
CREATE INDEX "accounts_uuid_idx" ON "public"."accounts"("uuid");

-- CreateIndex
CREATE INDEX "accounts_user_uuid_idx" ON "public"."accounts"("user_uuid");

-- CreateIndex
CREATE INDEX "accounts_slug_idx" ON "public"."accounts"("slug");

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
CREATE UNIQUE INDEX "coupons_uuid_key" ON "public"."coupons"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "coupons_stripe_coupon_id_key" ON "public"."coupons"("stripe_coupon_id");

-- CreateIndex
CREATE INDEX "coupons_account_uuid_idx" ON "public"."coupons"("account_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "service_coupons_uuid_key" ON "public"."service_coupons"("uuid");

-- CreateIndex
CREATE INDEX "service_coupons_service_uuid_idx" ON "public"."service_coupons"("service_uuid");

-- CreateIndex
CREATE INDEX "service_coupons_coupon_uuid_idx" ON "public"."service_coupons"("coupon_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "promotion_codes_uuid_key" ON "public"."promotion_codes"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "promotion_codes_stripe_promotion_code_id_key" ON "public"."promotion_codes"("stripe_promotion_code_id");

-- CreateIndex
CREATE INDEX "promotion_codes_coupon_uuid_idx" ON "public"."promotion_codes"("coupon_uuid");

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
CREATE UNIQUE INDEX "payments_stripe_receipt_url_key" ON "public"."payments"("stripe_receipt_url");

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
CREATE UNIQUE INDEX "ratings_booking_uuid_key" ON "public"."ratings"("booking_uuid");

-- CreateIndex
CREATE INDEX "ratings_uuid_idx" ON "public"."ratings"("uuid");

-- CreateIndex
CREATE INDEX "ratings_provider_uuid_idx" ON "public"."ratings"("provider_uuid");

-- CreateIndex
CREATE INDEX "ratings_booking_uuid_idx" ON "public"."ratings"("booking_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "chats_uuid_key" ON "public"."chats"("uuid");

-- CreateIndex
CREATE INDEX "chats_uuid_idx" ON "public"."chats"("uuid");

-- CreateIndex
CREATE INDEX "chats_provider_uuid_idx" ON "public"."chats"("provider_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "chat_participants_uuid_key" ON "public"."chat_participants"("uuid");

-- CreateIndex
CREATE INDEX "chat_participants_chat_uuid_idx" ON "public"."chat_participants"("chat_uuid");

-- CreateIndex
CREATE INDEX "chat_participants_account_uuid_idx" ON "public"."chat_participants"("account_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "chat_participants_chat_uuid_account_uuid_key" ON "public"."chat_participants"("chat_uuid", "account_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "chat_messages_uuid_key" ON "public"."chat_messages"("uuid");

-- CreateIndex
CREATE INDEX "chat_messages_chat_uuid_idx" ON "public"."chat_messages"("chat_uuid");

-- CreateIndex
CREATE INDEX "chat_messages_sender_uuid_idx" ON "public"."chat_messages"("sender_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "campaigns_uuid_key" ON "public"."campaigns"("uuid");

-- CreateIndex
CREATE INDEX "campaigns_uuid_idx" ON "public"."campaigns"("uuid");

-- CreateIndex
CREATE INDEX "campaigns_account_uuid_idx" ON "public"."campaigns"("account_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "message_templates_uuid_key" ON "public"."message_templates"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "message_templates_campaign_uuid_key" ON "public"."message_templates"("campaign_uuid");

-- CreateIndex
CREATE INDEX "message_templates_uuid_idx" ON "public"."message_templates"("uuid");

-- CreateIndex
CREATE INDEX "message_templates_account_uuid_idx" ON "public"."message_templates"("account_uuid");

-- CreateIndex
CREATE INDEX "message_templates_campaign_uuid_idx" ON "public"."message_templates"("campaign_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "automated_messages_uuid_key" ON "public"."automated_messages"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "automated_messages_message_template_uuid_key" ON "public"."automated_messages"("message_template_uuid");

-- CreateIndex
CREATE INDEX "automated_messages_uuid_idx" ON "public"."automated_messages"("uuid");

-- CreateIndex
CREATE INDEX "automated_messages_account_uuid_idx" ON "public"."automated_messages"("account_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "helper_documents_uuid_key" ON "public"."helper_documents"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "helper_documents_document_uuid_key" ON "public"."helper_documents"("document_uuid");

-- CreateIndex
CREATE INDEX "helper_documents_uuid_idx" ON "public"."helper_documents"("uuid");

-- CreateIndex
CREATE INDEX "helper_documents_account_uuid_idx" ON "public"."helper_documents"("account_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "faqs_uuid_key" ON "public"."faqs"("uuid");

-- CreateIndex
CREATE INDEX "faqs_uuid_idx" ON "public"."faqs"("uuid");

-- CreateIndex
CREATE INDEX "faqs_account_uuid_idx" ON "public"."faqs"("account_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "provider_analytics_uuid_key" ON "public"."provider_analytics"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "provider_analytics_account_uuid_key" ON "public"."provider_analytics"("account_uuid");

-- CreateIndex
CREATE INDEX "provider_analytics_uuid_idx" ON "public"."provider_analytics"("uuid");

-- CreateIndex
CREATE INDEX "provider_analytics_account_uuid_idx" ON "public"."provider_analytics"("account_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "credits_usage_uuid_key" ON "public"."credits_usage"("uuid");

-- CreateIndex
CREATE INDEX "credits_usage_account_uuid_idx" ON "public"."credits_usage"("account_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "voices_uuid_key" ON "public"."voices"("uuid");

-- CreateIndex
CREATE INDEX "voices_account_uuid_idx" ON "public"."voices"("account_uuid");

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
CREATE UNIQUE INDEX "documents_helper_document_uuid_key" ON "public"."documents"("helper_document_uuid");

-- CreateIndex
CREATE INDEX "documents_account_uuid_idx" ON "public"."documents"("account_uuid");

-- CreateIndex
CREATE INDEX "documents_service_uuid_idx" ON "public"."documents"("service_uuid");

-- CreateIndex
CREATE INDEX "documents_chat_message_uuid_idx" ON "public"."documents"("chat_message_uuid");

-- CreateIndex
CREATE INDEX "documents_helper_document_uuid_idx" ON "public"."documents"("helper_document_uuid");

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
ALTER TABLE "public"."coupons" ADD CONSTRAINT "coupons_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."service_coupons" ADD CONSTRAINT "service_coupons_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."service_coupons" ADD CONSTRAINT "service_coupons_coupon_uuid_fkey" FOREIGN KEY ("coupon_uuid") REFERENCES "public"."coupons"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."promotion_codes" ADD CONSTRAINT "promotion_codes_coupon_uuid_fkey" FOREIGN KEY ("coupon_uuid") REFERENCES "public"."coupons"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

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
ALTER TABLE "public"."chats" ADD CONSTRAINT "chats_provider_uuid_fkey" FOREIGN KEY ("provider_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."chat_participants" ADD CONSTRAINT "chat_participants_chat_uuid_fkey" FOREIGN KEY ("chat_uuid") REFERENCES "public"."chats"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."chat_participants" ADD CONSTRAINT "chat_participants_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."chat_participants" ADD CONSTRAINT "chat_participants_customer_uuid_fkey" FOREIGN KEY ("customer_uuid") REFERENCES "public"."customers"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."chat_messages" ADD CONSTRAINT "chat_messages_chat_uuid_fkey" FOREIGN KEY ("chat_uuid") REFERENCES "public"."chats"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."chat_messages" ADD CONSTRAINT "chat_messages_sender_uuid_fkey" FOREIGN KEY ("sender_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."campaigns" ADD CONSTRAINT "campaigns_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."campaigns" ADD CONSTRAINT "campaigns_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."message_templates" ADD CONSTRAINT "message_templates_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."message_templates" ADD CONSTRAINT "message_templates_campaign_uuid_fkey" FOREIGN KEY ("campaign_uuid") REFERENCES "public"."campaigns"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."automated_messages" ADD CONSTRAINT "automated_messages_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."automated_messages" ADD CONSTRAINT "automated_messages_message_template_uuid_fkey" FOREIGN KEY ("message_template_uuid") REFERENCES "public"."message_templates"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."helper_documents" ADD CONSTRAINT "helper_documents_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."helper_documents" ADD CONSTRAINT "helper_documents_document_uuid_fkey" FOREIGN KEY ("document_uuid") REFERENCES "public"."documents"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."faqs" ADD CONSTRAINT "faqs_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."provider_analytics" ADD CONSTRAINT "provider_analytics_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."credits_usage" ADD CONSTRAINT "credits_usage_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."voices" ADD CONSTRAINT "voices_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."account_themes" ADD CONSTRAINT "account_themes_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."analytics_events" ADD CONSTRAINT "analytics_events_booking_uuid_fkey" FOREIGN KEY ("booking_uuid") REFERENCES "public"."bookings"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."analytics_events" ADD CONSTRAINT "analytics_events_provider_uuid_fkey" FOREIGN KEY ("provider_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."analytics_events" ADD CONSTRAINT "analytics_events_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."analytics_events" ADD CONSTRAINT "analytics_events_campaign_uuid_fkey" FOREIGN KEY ("campaign_uuid") REFERENCES "public"."campaigns"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."documents" ADD CONSTRAINT "documents_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."documents" ADD CONSTRAINT "documents_customer_note_uuid_fkey" FOREIGN KEY ("customer_note_uuid") REFERENCES "public"."customer_notes"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."documents" ADD CONSTRAINT "documents_service_uuid_fkey" FOREIGN KEY ("service_uuid") REFERENCES "public"."services"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."documents" ADD CONSTRAINT "documents_chat_message_uuid_fkey" FOREIGN KEY ("chat_message_uuid") REFERENCES "public"."chat_messages"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
