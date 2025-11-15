import { IsNotEmpty, IsOptional, IsString } from "class-validator";


export class CreateVoiceDto {
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    name?: string;

    @IsString()
    @IsNotEmpty()
    voice_id: string;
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
