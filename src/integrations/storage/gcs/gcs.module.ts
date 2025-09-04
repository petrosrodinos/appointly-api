import { Logger, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GcsAdapter } from './gcs.adapter';
import { GcsIntegrationService } from './gcs.service';
import { GcsConfig } from './gcs.config';

@Module({
    imports: [ConfigModule],
    providers: [
        GcsIntegrationService,
        GcsAdapter,
        GcsConfig,
        Logger
    ],
    exports: [GcsIntegrationService, GcsAdapter],
})
export class GcsIntegrationModule { }
