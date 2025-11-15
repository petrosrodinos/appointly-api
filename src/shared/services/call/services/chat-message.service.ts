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

    async sendChatMessage(chatMessageData: SendBulkChatCallMessagesDto): Promise<void> {

        try {

            const { voice_id, chat_type, message, provider, recipients } = chatMessageData;

            const textToSpeech = await this.elevenlabsService.textToSpeech(message, voice_id);

            const token = uuidv4();
            await this.cacheService.set(token, textToSpeech, 2 * 60 * 1000);

            const call = await this.callsService.makeCall({
                to: `+30${chatMessageData.recipients[0].phone}`,
                url: ApiUrls.voices_audio_url(token),
            });

            console.log(call);
            return call;

        } catch (error) {
            this.logger.error(`Failed to send chat message:`, error);
            throw error;
        }
    }
}