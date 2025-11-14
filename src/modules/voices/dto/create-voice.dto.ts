import { IsNotEmpty, IsOptional, IsString } from "class-validator";


export class CreateVoiceDto {
    @IsString()
    title: string;

    @IsString()
    voice_id: string;
}

export class PlayVoiceDto {
    @IsString()
    @IsNotEmpty()
    text: string;
}
