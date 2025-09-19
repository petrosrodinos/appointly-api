import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { StripeAccountsService } from './services/stripe-accounts..service';
import { StripeProductsService } from './services/stripe-products.service';
import { StripeConfig } from './stripe.config';
import { StripePaymentsService } from './services/stripe-payments.service';

@Module({
    imports: [ConfigModule],
    providers: [StripeConfig, StripeAccountsService, StripeProductsService, StripePaymentsService],
    exports: [StripeConfig, StripeAccountsService, StripeProductsService, StripePaymentsService],
})
export class StripeIntegrationModule { }
