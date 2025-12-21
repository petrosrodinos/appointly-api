import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { ProviderAnalyticsJob } from './provider-analytics.job';
import { ProviderAnalyticsCron } from './provider-analytics.cron';
import { ProviderAnalyticsModule } from '@/modules/provider-analytics/provider-analytics.module';

@Module({
    imports: [
        ScheduleModule.forRoot(),
        ProviderAnalyticsModule,
    ],
    providers: [
        ProviderAnalyticsJob,
        ProviderAnalyticsCron,
    ],
})
export class ProviderAnalyticsBackgroundModule { }
