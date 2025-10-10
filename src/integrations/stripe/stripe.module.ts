import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { StripeAccountsService } from './services/stripe-accounts..service';
import { StripeProductsService } from './services/stripe-products.service';
import { StripeConfig } from './stripe.config';
import { StripePaymentsService } from './services/stripe-payments.service';
import { StripePaymentsWebhooksService } from './services/stripe-payments-webhooks.service';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';
import { MailIntegrationModule } from '../notifications/mail/mail.module';

@Module({
    imports: [ConfigModule, PrismaModule, MailIntegrationModule],
    providers: [StripeConfig, StripeAccountsService, StripeProductsService, StripePaymentsService, StripePaymentsWebhooksService],
    exports: [StripeConfig, StripeAccountsService, StripeProductsService, StripePaymentsService, StripePaymentsWebhooksService],
})
export class StripeIntegrationModule { }
