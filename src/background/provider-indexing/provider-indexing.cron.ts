import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ProviderIndexingJob } from './provider-indexing.job';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ProviderIndexingCron {
    private readonly logger = new Logger(ProviderIndexingCron.name);
    constructor(
        private readonly job: ProviderIndexingJob,
        private readonly configService: ConfigService,
    ) { }

    @Cron(CronExpression.EVERY_DAY_AT_9AM)
    async handle(): Promise<void> {
        if (this.configService.get('ENABLE_PROVIDER_INDEXING_SYNC') !== 'true') {
            return;
        }
        try {
            await this.job.run();
        } catch (error) {
            this.logger.error('Provider info sync failed', error);
        }
    }
}
