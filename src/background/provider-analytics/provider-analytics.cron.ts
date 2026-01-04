import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ProviderAnalyticsJob } from './provider-analytics.job';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ProviderAnalyticsCron {
    private readonly logger = new Logger(ProviderAnalyticsCron.name);
    constructor(
        private readonly job: ProviderAnalyticsJob,
        private readonly configService: ConfigService,
    ) { }

    @Cron(CronExpression.EVERY_DAY_AT_10AM)
    async handle(): Promise<void> {
        if (this.configService.get('ENABLE_PROVIDER_ANALYTICS_SYNC') !== 'true') {
            return;
        }
        try {
            await this.job.run();
        } catch (error) {
            this.logger.error('Provider analytics sync failed', error);
        }
    }
}
