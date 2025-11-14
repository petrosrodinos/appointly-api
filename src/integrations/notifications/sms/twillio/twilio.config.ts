import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';


@Injectable()
export class TwillioConfig {
    private twillioClient: any;
    private readonly logger = new Logger(TwillioConfig.name);

    constructor(private readonly configService: ConfigService) {
        this.initTwilio();
    }

    private initTwilio() {
        const accountSid = this.configService.get<string>('TWILIO_ACCOUNT_SID');
        const authToken = this.configService.get<string>('TWILIO_AUTH_TOKEN');
        if (!accountSid || !authToken) {
            this.logger.error('TWILIO_ACCOUNT_SID or TWILIO_AUTH_TOKEN is not configured');
            return;
        }

        this.twillioClient = require('twilio')(accountSid, authToken);

        this.logger.debug('Twillio initialized');

    }

    getTwillioClient(): any {
        return this.twillioClient;
    }


}