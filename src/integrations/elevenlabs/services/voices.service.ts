import { Injectable, BadRequestException } from '@nestjs/common';
import { VoiceSearchType } from '@/modules/voices/dto/voice-search.schema';
import { ElevenLabsConfig } from '../config/elevenlabs.config';
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';
import { ElevenLabsUtils } from '../utils/elevenlabs.utils';
import { VoiceSearchResponse } from '../interfaces/voices.interface';
import { Readable } from 'stream';
import { HttpService } from '@nestjs/axios';
import { map } from 'rxjs';
@Injectable()
export class VoicesService {
    private elevenLabsClient: ElevenLabsClient;


    constructor(
        private readonly elevenLabsConfig: ElevenLabsConfig,
        private httpService: HttpService,
    ) {
        this.elevenLabsClient = this.elevenLabsConfig.getElevenLabsClient();
    }

    async getCustomVoice(voiceId: string) {
        try {
            const response = await this.elevenLabsClient.voices.get(voiceId);
            return ElevenLabsUtils.mapVoiceToSummary(response);
        } catch (error) {
            return null;
        }
    }

    async textToSpeech(text: string, voiceId: string = 't5ztDJA7pj9EyW9QIcJ2'): Promise<Buffer> {
        try {

            const response = await this.elevenLabsClient.textToSpeech.convert(voiceId, {
                outputFormat: "mp3_44100_128",
                text: text,
                modelId: "eleven_multilingual_v2",
            });

            return ElevenLabsUtils.readableStreamToBuffer(response);

        } catch (error) {
            throw new BadRequestException(error.message || 'An unexpected error occurred');
        }
    }

    async getVoices() {
        try {
            const response = await this.elevenLabsClient.voices.getAll();
            return response;
        } catch (error) {
            throw new BadRequestException(error.message || 'An unexpected error occurred');
        }
    }

    async getSharedVoice(voiceId: string, filters: VoiceSearchType) {
        try {

            const response = await this.searchVoices({
                ...filters,
                limit: 100,
            });

            const voice = response.data?.find(voice => voice.voice_id === voiceId);

            if (!voice) {
                return null;
            }

            return voice;
        } catch (error) {
            return null;
        }
    }

    async removeVoice(voiceId: string) {
        try {
            const response = await this.elevenLabsClient.voices.delete(voiceId);
            return response;
        } catch (error) {
            throw new BadRequestException(error.message || 'An unexpected error occurred');
        }
    }

    async searchVoices(filters: VoiceSearchType) {
        try {
            const request: any = {};

            if (filters.category) {
                request.category = filters.category;
            }

            if (filters.gender) {
                request.gender = filters.gender;
            }

            if (filters.accent) {
                request.accent = filters.accent;
            }

            if (filters.age) {
                request.age = filters.age;
            }

            if (filters.language) {
                request.language = filters.language;
            }

            if (filters.search) {
                request.search = filters.search;
            }

            if (filters.sort) {
                request.sort = filters.sort;
            }

            if (filters.limit) {
                request.pageSize = filters.limit;
            }

            if (filters.page) {
                request.page = filters.page;
            }


            const response = await this.elevenLabsClient.voices.getShared(request);
            const formattedResponse: VoiceSearchResponse = {
                data: ElevenLabsUtils.mapSharedVoicesToSummary(response.voices),
                has_more: response.hasMore,
            };
            return formattedResponse;

        } catch (error) {
            throw new BadRequestException(error.message || 'An unexpected error occurred');
        }
    }

    async getAudioFromSample(voiceId: string, sampleId: string): Promise<Buffer> {
        try {
            const response = await this.elevenLabsClient.voices.samples.audio.get(voiceId, sampleId);
            return ElevenLabsUtils.readableStreamToBuffer(response);
        } catch (error) {
            throw new BadRequestException(error.message || 'An unexpected error occurred');
        }
    }

    async cloneVoice(name: string, files: Express.Multer.File[]) {
        try {
            const fileStreams = files.map(file => Readable.from(file.buffer));

            const request: any = {
                name,
                files: fileStreams,
                removeBackgroundNoise: true,
            };

            const response = await this.elevenLabsClient.voices.ivc.create(request);
            return response;
        } catch (error) {
            throw new BadRequestException(error.message || 'An unexpected error occurred');
        }
    }
}