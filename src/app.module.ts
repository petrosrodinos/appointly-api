import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from './shared/config/env/env.module';
import { MailModule } from './modules/internal/mail/mail.module';
import { SmsModule } from './modules/internal/sms/sms.module';
import { AiModule } from './modules/internal/ai/ai.module';
import { RedisModule } from './core/databases/redis/redis.module';
import { RedisCacheModule } from './modules/internal/redis-cache/redis-cache.module';
import { AuthModule } from './modules/auth/auth.module';
import { AccountModule } from './modules/account/account.module';
import { UsersModule } from './modules/users/users.module';
import { OpeningHoursModule } from './modules/opening-hours/opening-hours.module';
import { ServicesModule } from './modules/services/services.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { CustomersModule } from './modules/customers/customers.module';
import { GoogleMapsModule } from './modules/google-maps/google-maps.module';
import { StorageModule } from './modules/internal/storage/storage.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { StripeModule } from './modules/stripe/stripe.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { ClosurePeriodModule } from './modules/holidays/closure-period.module';
import { CustomerNotesModule } from './modules/customer-notes/customer-notes.module';
import { AnalyticsEventsModule } from './modules/analytics-events/analytics-events.module';
import { AccountThemesModule } from './modules/account-themes/account-themes.module';
import { RatingsModule } from './modules/ratings/ratings.module';
import { ChatsModule } from './modules/chats/chats.module';
import { CampaignsModule } from './modules/campaigns/campaigns.module';
import { HelperDocumentsModule } from './modules/helper-documents/helper-documents.module';
import { FaqModule } from './modules/faq/faq.module';
import { ProviderAnalyticsModule } from './modules/provider-analytics/provider-analytics.module';
import { CouponsModule } from './modules/coupons/coupons.module';
import { CreditsUsageModule } from './modules/credits-usage/credits-usage.module';
import { VoicesModule } from './modules/voices/voices.module';
import { CallsModule } from './modules/calls/calls.module';
import { ProviderIndexingBackgroundModule } from './background/provider-indexing/provider-indexing.module';
import { ProviderAnalyticsBackgroundModule } from './background/provider-analytics/provider-analytics.module';
import { MessageTemplatesModule } from './modules/message-templates/message-templates.module';
import { ProviderEmployeesModule } from './modules/provider-employees/provider-employees.module';
import { QueuesModule } from './core/queues/queues.module';
import { BullBoardModule } from './core/queues/bull-board.module';
import { FeatureFlagsModule } from './modules/feature-flags/feature-flags.module';
import { AdminModule } from './modules/admin/admin.module';
import { WebsocketModule } from './core/websocket/websocket.module';
import { AiIntegrationModule } from './integrations/ai/ai.module';

@Module({
  imports: [
    ConfigModule,
    MailModule,
    SmsModule,
    AiModule,
    RedisModule,
    QueuesModule,
    BullBoardModule,
    WebsocketModule,
    RedisCacheModule,
    AiIntegrationModule,
    // GraphQLModule,
    AuthModule,
    AccountModule,
    UsersModule,
    OpeningHoursModule,
    ServicesModule,
    BookingsModule,
    CustomersModule,
    GoogleMapsModule,
    StorageModule,
    DocumentsModule,
    StripeModule,
    PaymentsModule,
    ClosurePeriodModule,
    CustomerNotesModule,
    AnalyticsEventsModule,
    AccountThemesModule,
    RatingsModule,
    ChatsModule,
    CampaignsModule,
    HelperDocumentsModule,
    FaqModule,
    ProviderAnalyticsModule,
    CouponsModule,
    CreditsUsageModule,
    CallsModule,
    VoicesModule,
    ProviderIndexingBackgroundModule,
    ProviderAnalyticsBackgroundModule,
    MessageTemplatesModule,
    ProviderEmployeesModule,
    FeatureFlagsModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
