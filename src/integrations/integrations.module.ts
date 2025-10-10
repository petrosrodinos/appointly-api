import { Module } from '@nestjs/common';
import { NotificationsIntegrationModule } from './notifications/notifications.module';
import { GcsIntegrationModule } from './storage/gcs/gcs.module';
import { AiIntegrationModule } from './ai/ai.module';
import { StripeIntegrationModule } from './stripe/stripe.module';

@Module({
    imports: [
        NotificationsIntegrationModule,
        GcsIntegrationModule,
        AiIntegrationModule,
        StripeIntegrationModule
    ],
    exports: [
        NotificationsIntegrationModule,
        GcsIntegrationModule,
        AiIntegrationModule,
        StripeIntegrationModule
    ],
})
export class IntegrationsModule { }
