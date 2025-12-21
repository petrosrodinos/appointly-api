import { Injectable, Logger } from '@nestjs/common';
import { ProviderIndexingService } from '@/shared/services/provider-indexing/provider-indexing.service';

@Injectable()
export class ProviderIndexingJob {
    private readonly logger = new Logger(ProviderIndexingJob.name);

    constructor(
        private readonly providerInfoService: ProviderIndexingService,
    ) { }

    async run(): Promise<void> {

        try {
            this.logger.log('Provider info sync started');

            await this.providerInfoService.upsertProvidersInfo();

            this.logger.log('Provider info sync finished');

        } catch (error) {
            this.logger.error('Provider info sync failed', error);
        }
    }
}
