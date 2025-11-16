import { Injectable, Logger } from "@nestjs/common";
import { CreateCall } from "../interfaces/calls.interfaces";
import { TwillioConfig } from "../config/twilio.config";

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
            const call = await this.twillioClient.calls.create({
                to: create_call.to,
                from: create_call.from || this.twillioNumbers['US'],
                url: create_call.url,
            });

            return call;
        } catch (error) {
            this.logger.error(`Error making call: ${error.message}`);
            throw error;
        }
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
