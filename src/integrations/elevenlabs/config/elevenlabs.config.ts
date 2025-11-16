import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class ElevenLabsConfig {

    private elevenLabsClient: ElevenLabsClient;
    private readonly logger = new Logger(ElevenLabsConfig.name);

    constructor(private readonly configService: ConfigService) {
        this.initElevenLabsClient();
    }

    private initElevenLabsClient() {
        try {

            this.elevenLabsClient = new ElevenLabsClient({
                environment: "https://api.elevenlabs.io",
                apiKey: this.configService.get('ELEVENLABS_API_KEY'),
            });

            this.logger.debug('ElevenLabs initialized');
        } catch (error) {
            throw new Error('Failed to initialize ElevenLabs client');
        }
    }

    getElevenLabsClient(): ElevenLabsClient {
        return this.elevenLabsClient;
    }

    getApiKey(): string {
        return this.configService.get('ELEVENLABS_API_KEY');
    }
}