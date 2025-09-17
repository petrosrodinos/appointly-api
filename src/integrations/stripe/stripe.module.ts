import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { StripeIntegrationService } from './services/stripe-accounts..service';
import stripeConfig from './stripe.config';

@Module({
    imports: [ConfigModule.forFeature(stripeConfig)],
    providers: [StripeIntegrationService],
    exports: [StripeIntegrationService],
})
export class StripeIntegrationModule { }
