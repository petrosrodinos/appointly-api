import { CallsService } from "@/integrations/notifications/twillio/services/calls.service";
import { Injectable, Logger } from "@nestjs/common";
import { VoicesService } from "@/integrations/elevenlabs/services/voices.service";
import { ChatMessageData } from "../../email/interfaces/chat-message.interface";
import { CacheService } from "../../cache/cache.service";
import { v4 as uuidv4 } from 'uuid';
import { ApiUrls } from "@/shared/config/app-urls";
import { SendBulkChatCallMessagesDto } from "../interfaces/chat.message.interface";

@Injectable()
export class ChatMessageCallService {

    private readonly logger = new Logger(ChatMessageCallService.name);

    constructor(
        private readonly callsService: CallsService,
        private readonly elevenlabsService: VoicesService,
        private readonly cacheService: CacheService,
    ) { }


    async sendBulkChatCallMessages(chatMessageData: SendBulkChatCallMessagesDto): Promise<void> {

        try {

            const { voice_id, content, recipients } = chatMessageData;

            const textToSpeech = await this.elevenlabsService.textToSpeech(content, voice_id);

            const token = uuidv4();
            await this.cacheService.set(token, textToSpeech, 10 * 60 * 1000);

            await Promise.all(recipients.map(async (recipient) => {
                return this.callsService.makeCall({
                    to: `${recipient.phone_country_code}${recipient.phone}`,
                    url: ApiUrls.voices_audio_url(token),
                });
            }));

        } catch (error) {
            this.logger.error(`Failed to send bulk chat call messages:`, error);
            throw error;
        }
    }
}