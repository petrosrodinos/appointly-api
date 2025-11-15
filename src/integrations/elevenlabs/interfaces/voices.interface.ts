
export interface VoiceSearchResponse {
    voices: SharedVoice[];
    has_more: boolean;
}

export interface SharedVoice {
    voice_id: string;
    name: string;
    accent: string;
    gender: string;
    age: string;
    category: string;
    language: string;
    descriptive?: string;
    locale?: string;
    use_case?: string;
    description: string;
    preview_url: string;
    rate: number;
    verified_languages?: SharedVoiceVerifiedLanguage[];
    samples?: any[];
}

export interface SharedVoiceSample {
    sampleId: string;
    fileName: string;
    mimeType: string;
}

export interface SharedVoiceVerifiedLanguage {
    language: string;
    modelId: string;
    accent?: string;
    locale?: string;
    previewUrl: string;
}








