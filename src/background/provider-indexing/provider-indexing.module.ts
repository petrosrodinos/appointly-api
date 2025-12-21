import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { ProviderIndexingModule } from '@/shared/services/provider-indexing/provider-indexing.module';
import { ProviderIndexingJob } from './provider-indexing.job';
import { ProviderIndexingCron } from './provider-indexing.cron';

@Module({
    imports: [
        ScheduleModule.forRoot(),
        ProviderIndexingModule,
    ],
    providers: [
        ProviderIndexingJob,
        ProviderIndexingCron,
    ],
})
export class ProviderIndexingBackgroundModule { }
