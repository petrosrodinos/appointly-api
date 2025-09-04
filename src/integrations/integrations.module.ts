import { Module } from '@nestjs/common';
import { NotificationsIntegrationModule } from './notfications/notifications.module';
import { GcsIntegrationModule } from './storage/gcs/gcs.module';
import { AiIntegrationModule } from './ai/ai.module';

@Module({
    imports: [
        NotificationsIntegrationModule,
        GcsIntegrationModule,
        AiIntegrationModule
    ],
    exports: [
        NotificationsIntegrationModule,
        GcsIntegrationModule,
        AiIntegrationModule
    ],
})
export class IntegrationsModule { }
