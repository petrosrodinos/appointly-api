import { Module } from '@nestjs/common';
import { AiIntegrationService } from './services/ai.service';
import { AiConfig } from './utils/ai.config';

@Module({
    imports: [],
    providers: [AiIntegrationService, AiConfig],
    exports: [AiIntegrationService],
})
export class AiIntegrationModule { }
