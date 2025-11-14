import { Logger, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TwillioAdapter } from './twillio/twilio.adapter';
import { TwillioConfig } from './twillio/twilio.config';
import { BookingSmsService } from '../../../shared/services/sms/services/booking-sms.service';
import { SmsIntegrationService } from './services/sms.service';
import { CallsIntegrationService } from './services/calls.service';

@Module({
    imports: [ConfigModule],
    providers: [
        SmsIntegrationService,
        TwillioAdapter,
        TwillioConfig,
        Logger,
        BookingSmsService,
        CallsIntegrationService
    ],
    exports: [SmsIntegrationService, TwillioAdapter, BookingSmsService, CallsIntegrationService],
})
export class SmsIntegrationModule { }
