import { IsNotEmpty, IsObject, IsOptional, IsString } from "class-validator";
import { VoiceSearchType } from "./voice-search.schema";


export class CreateVoiceDto {
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    name?: string;

    @IsString()
    @IsNotEmpty()
    voice_id: string;

    @IsOptional()
    @IsObject()
    metadata?: VoiceSearchType;
}

export class CloneVoiceDto {
    @IsString()
    @IsNotEmpty()
    name: string;
}

export class PlayVoiceDto {
    @IsString()
    @IsNotEmpty()
    text: string;
}
