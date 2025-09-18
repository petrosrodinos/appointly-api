import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { StripeIntegrationService } from './services/stripe-accounts..service';
import { StripeProductsService } from './services/stripe-products.service';
import { StripeConfig } from './stripe.config';

@Module({
    imports: [ConfigModule],
    providers: [StripeConfig, StripeIntegrationService, StripeProductsService],
    exports: [StripeConfig, StripeIntegrationService, StripeProductsService],
})
export class StripeIntegrationModule { }
