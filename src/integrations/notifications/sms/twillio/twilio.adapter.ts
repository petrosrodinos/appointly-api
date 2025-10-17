import { Injectable, Logger } from "@nestjs/common";
import { CreateSms, ShortCode } from "../interfaces/sms.interfaces";
import { TwillioConfig } from "./twilio.config";

@Injectable()
export class TwillioAdapter {
    private twillioClient: any;
    private shortCodes: ShortCode;
    private readonly logger = new Logger(TwillioAdapter.name);

    constructor(
        private twillioConfig: TwillioConfig
    ) {
        this.twillioClient = this.twillioConfig.getTwillioClient();
        this.shortCodes = this.twillioConfig.getTwilioShortCodes();
    }


    public async sendSms(create_sms: CreateSms) {
        try {
            const shortcode = (create_sms.from || this.shortCodes.sentify).substring(0, 10);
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


}
