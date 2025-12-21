import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ProviderIndexingJob } from './provider-indexing.job';

@Injectable()
export class ProviderIndexingCron {
    private readonly logger = new Logger(ProviderIndexingCron.name);
    constructor(
        private readonly job: ProviderIndexingJob,
    ) { }

    @Cron(CronExpression.EVERY_DAY_AT_9AM, {
        disabled: process.env.ENABLE_PROVIDER_INDEXING_SYNC ? process.env.ENABLE_PROVIDER_INDEXING_SYNC === 'true' : false,
    })
    async handle(): Promise<void> {
        try {
            await this.job.run();
        } catch (error) {
            this.logger.error('Provider info sync failed', error);
        }
    }
}
