import { Injectable, Logger } from "@nestjs/common";
import { CreateSms, ShortCode, ShortCodeTypes } from "../interfaces/sms.interfaces";
import { TwillioConfig } from "./twilio.config";
import { CreateCall } from "../interfaces/calls.interfaces";

@Injectable()
export class TwillioAdapter {
    private twillioClient: any;
    private shortCodes: ShortCode;
    private readonly logger = new Logger(TwillioAdapter.name);

    constructor(
        private twillioConfig: TwillioConfig
    ) {
        this.twillioClient = this.twillioConfig.getTwillioClient();
    }


    public async sendSms(create_sms: CreateSms) {
        try {
            const shortcode = (create_sms.from || this.shortCodes.appointly).substring(0, 10);
            const msg = {
                to: create_sms.to,
                from: shortcode,
                body: create_sms.body,
            }
            return await this.twillioClient.messages.create(msg);
        } catch (error) {
            this.logger.error(error.message);
            throw new Error(error);
        }
    }

    public async makeCall(create_call: CreateCall) {
        try {
            return await this.twillioClient.calls.create(create_call);
        } catch (error) {
            this.logger.error(error.message);
            throw new Error(error);
        }
    }


    getTwilioNumbers(): { [key: string]: string } {
        return {
            'US': '+17089059169',
        };
    }

    getTwilioNumber(country: string): string {
        return this.getTwilioNumbers()[country];
    }

    getTwilioShortCodes(): ShortCode {
        return ShortCodeTypes;
    }


}
