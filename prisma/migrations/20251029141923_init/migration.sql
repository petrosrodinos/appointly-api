-- CreateTable
CREATE TABLE "public"."faqs" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "account_uuid" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "faqs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "faqs_uuid_key" ON "public"."faqs"("uuid");

-- CreateIndex
CREATE INDEX "faqs_uuid_idx" ON "public"."faqs"("uuid");

-- CreateIndex
CREATE INDEX "faqs_account_uuid_idx" ON "public"."faqs"("account_uuid");

-- AddForeignKey
ALTER TABLE "public"."faqs" ADD CONSTRAINT "faqs_account_uuid_fkey" FOREIGN KEY ("account_uuid") REFERENCES "public"."accounts"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
