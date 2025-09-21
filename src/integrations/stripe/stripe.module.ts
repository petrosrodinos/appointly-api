import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { StripeAccountsService } from './services/stripe-accounts..service';
import { StripeProductsService } from './services/stripe-products.service';
import { StripeConfig } from './stripe.config';
import { StripePaymentsService } from './services/stripe-payments.service';
import { StripeWebhooksService } from './services/stripe-webhooks.service';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';

@Module({
    imports: [ConfigModule, PrismaModule],
    providers: [StripeConfig, StripeAccountsService, StripeProductsService, StripePaymentsService, StripeWebhooksService],
    exports: [StripeConfig, StripeAccountsService, StripeProductsService, StripePaymentsService, StripeWebhooksService],
})
export class StripeIntegrationModule { }
