import { Logger, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TwillioConfig } from './config/twilio.config';
import { SmsService } from './services/sms.service';
import { CallsService } from './services/calls.service';

@Module({
    imports: [ConfigModule],
    providers: [
        SmsService,
        TwillioConfig,
        Logger,
        CallsService
    ],
    exports: [SmsService, CallsService],
})
export class TwillioModule { }
