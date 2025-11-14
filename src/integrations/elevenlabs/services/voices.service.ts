import { Injectable, BadRequestException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';

@Injectable()
export class VoicesService {
    constructor(
        private readonly httpService: HttpService,
    ) { }

    async playVoice(text: string, voiceId: string = 't5ztDJA7pj9EyW9QIcJ2'): Promise<Buffer> {
        try {
            const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`;
            const headers = {
                'xi-api-key': process.env.ELEVENLABS_API_KEY!,
                'Content-Type': 'application/json',
            };

            const response = await this.httpService.axiosRef.post(
                url,
                {
                    text,
                    model_id: 'eleven_multilingual_v2',
                    voice_settings: {
                        stability: 0.4,
                        similarity_boost: 0.8,
                    },
                },
                { headers, responseType: 'arraybuffer' },
            );

            return Buffer.from(response.data);
        } catch (error) {
            console.log(error);
            throw new BadRequestException(error.message || 'An unexpected error occurred');
        }
    }
}