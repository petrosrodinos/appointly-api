import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ProviderAnalyticsJob } from './provider-analytics.job';

@Injectable()
export class ProviderAnalyticsCron {
    private readonly logger = new Logger(ProviderAnalyticsCron.name);
    constructor(
        private readonly job: ProviderAnalyticsJob,
    ) { }

    @Cron(CronExpression.EVERY_DAY_AT_10AM, {
        disabled: process.env.ENABLE_PROVIDER_ANALYTICS_SYNC ? process.env.ENABLE_PROVIDER_ANALYTICS_SYNC === 'true' : false,
    })
    async handle(): Promise<void> {
        try {
            await this.job.run();
        } catch (error) {
            this.logger.error('Provider analytics sync failed', error);
        }
    }
}
