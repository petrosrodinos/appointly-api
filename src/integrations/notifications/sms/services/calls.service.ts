import { Injectable, Logger } from "@nestjs/common";
import { TwillioAdapter } from "../twillio/twilio.adapter";
import { CreateCall } from "../interfaces/calls.interfaces";

@Injectable()
export class CallsIntegrationService {

    private readonly logger = new Logger(CallsIntegrationService.name);
    private twillioNumbers: { [key: string]: string } = {};

    constructor(
        private twillioAdapter: TwillioAdapter
    ) {
        this.twillioNumbers = this.twillioAdapter.getTwilioNumbers();
    }

    async makeCall(create_call: CreateCall) {
        try {
            const call = await this.twillioAdapter.makeCall({
                to: create_call.to,
                from: create_call.from || this.twillioNumbers['US'],
                url: create_call.url,
            });

            this.logger.debug(`Call initiated: ${call.sid}`);
            return call;
        } catch (error) {
            this.logger.error(`Error making call: ${error.message}`);
            throw error;
        }
    }


}
