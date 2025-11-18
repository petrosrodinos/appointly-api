import { Injectable, Logger } from "@nestjs/common";
import { CreateCall } from "../interfaces/calls.interfaces";
import { TwillioConfig } from "../config/twilio.config";
import { CallsUtils } from "../utils/calls.utils";

@Injectable()
export class CallsService {

    private twillioNumbers: { [key: string]: string } = {};
    private twillioClient: any;


    constructor(
        private twillioConfig: TwillioConfig,
        private logger: Logger
    ) {
        this.twillioClient = this.twillioConfig.getTwillioClient();
        this.twillioNumbers = this.twillioConfig.getTwilioNumbers();
    }

    async makeCall(create_call: CreateCall) {
        try {

            const callParams: any = {
                to: create_call.to,
                from: create_call.from || this.twillioNumbers['US'],
            };

            let twiml = '';

            if (create_call.message) {
                twiml = `<?xml version="1.0" encoding="UTF-8"?><Response><Say>${CallsUtils.escapeXml(create_call.message)}</Say></Response>`;
                callParams.twiml = twiml;
            } else if (create_call.url) {
                twiml = `<?xml version="1.0" encoding="UTF-8"?><Response><Play>${create_call.url}</Play></Response>`;
                callParams.twiml = twiml;
            }

            const call = await this.twillioClient.calls.create(callParams);

            return call;
        } catch (error) {
            this.logger.error(`Error making call: ${error.message}`);
            throw error;
        }
    }

    private escapeXml(text: string): string {
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }

    async getCall(call_sid: string) {
        try {
            const call = await this.twillioClient.calls(call_sid).fetch();
            return call;
        } catch (error) {
            this.logger.error(`Error getting call: ${error.message}`);
            throw error
        }
    }


}
