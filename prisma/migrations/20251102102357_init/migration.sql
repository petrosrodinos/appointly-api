-- AlterTable
ALTER TABLE "public"."payments" ADD COLUMN     "payer_type" "public"."AccountType" NOT NULL DEFAULT 'CLIENT',
ALTER COLUMN "booking_uuid" DROP NOT NULL,
ALTER COLUMN "client_uuid" DROP NOT NULL;

-- CreateTable
CREATE TABLE "public"."credits" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "credits_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "credits_uuid_key" ON "public"."credits"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "credits_account_uuid_key" ON "public"."credits"("account_uuid");

-- CreateIndex
CREATE INDEX "credits_account_uuid_idx" ON "public"."credits"("account_uuid");

-- AddForeignKey
ALTER TABLE "public"."credits" ADD CONSTRAINT "credits_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
