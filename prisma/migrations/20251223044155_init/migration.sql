-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "AutomatedMessageSendAt" ADD VALUE 'ONE_HOUR_BEFORE';
ALTER TYPE "AutomatedMessageSendAt" ADD VALUE 'TWO_HOURS_BEFORE';
ALTER TYPE "AutomatedMessageSendAt" ADD VALUE 'ONE_DAY_BEFORE';
ALTER TYPE "AutomatedMessageSendAt" ADD VALUE 'TWO_DAYS_BEFORE';
ALTER TYPE "AutomatedMessageSendAt" ADD VALUE 'ONE_WEEK_BEFORE';
ALTER TYPE "AutomatedMessageSendAt" ADD VALUE 'TWO_WEEKS_BEFORE';
ALTER TYPE "AutomatedMessageSendAt" ADD VALUE 'ONE_MONTH_BEFORE';
ALTER TYPE "AutomatedMessageSendAt" ADD VALUE 'TWO_MONTHS_BEFORE';
ALTER TYPE "AutomatedMessageSendAt" ADD VALUE 'ONE_YEAR_BEFORE';

-- AlterTable
ALTER TABLE "services" ALTER COLUMN "duration_unit" SET DEFAULT 'MINUTES';
