import { SharedVoice } from '../interfaces/voices.interface';

export class ElevenLabsUtils {
    static async readableStreamToBuffer(stream: ReadableStream): Promise<Buffer> {
        const reader = stream.getReader();
        const chunks: Uint8Array[] = [];

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            chunks.push(value);
        }

        return Buffer.concat(chunks.map((chunk) => Buffer.from(chunk)));
    }

    static mapSharedVoiceToSummary(voice: any): SharedVoice {
        return {
            voice_id: voice.voiceId,
            name: voice.name,
            accent: voice.accent,
            gender: voice.gender,
            age: voice.age,
            category: voice.category,
            language: voice.language,
            locale: voice.locale,
            description: voice.description,
            preview_url: voice.previewUrl,
            rate: voice.rate,
        };
    }

    static mapSharedVoicesToSummary(voices: any): SharedVoice[] {
        return voices.map(voice => this.mapSharedVoiceToSummary(voice));
    }


    static mapVoiceToSummary(voice: any): SharedVoice {

        return {
            voice_id: voice.voiceId,
            name: voice.name,
            description: voice.description,
            preview_url: voice.previewUrl,
            category: voice.category,
            accent: voice.labels.accent,
            gender: voice.labels.gender,
            age: voice.labels.age,
            language: voice.labels.language,
            descriptive: voice.labels.descriptive,
            use_case: voice.labels.use_case,
            rate: voice.rate,
            samples: voice.samples.map(sample => ({
                sample_id: sample.sampleId,
                file_name: sample.fileName,
                mime_type: sample.mimeType,
            })),
            verified_languages: voice.verifiedLanguages.map(lang => ({
                language: lang.language,
                model_id: lang.modelId,
                accent: lang.accent,
                locale: lang.locale,
            })),
        };
    }

}