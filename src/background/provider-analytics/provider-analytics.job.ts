import { Injectable, Logger } from '@nestjs/common';
import { ProviderAnalyticsService } from '@/modules/provider-analytics/provider-analytics.service';

@Injectable()
export class ProviderAnalyticsJob {
    private readonly logger = new Logger(ProviderAnalyticsJob.name);

    constructor(
        private readonly providerAnalyticsService: ProviderAnalyticsService,
    ) { }

    async run(): Promise<void> {

        try {
            this.logger.log('Provider analytics sync started');

            await this.providerAnalyticsService.updateProviderAnalytics();

            this.logger.log('Provider analytics sync finished');

        } catch (error) {
            this.logger.error('Provider analytics sync failed', error);
        }
    }
}
