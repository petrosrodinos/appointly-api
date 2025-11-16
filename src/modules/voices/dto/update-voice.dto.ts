import { PartialType } from '@nestjs/swagger';
import { CreateVoiceDto } from './create-voice.dto';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdateVoiceDto extends PartialType(CreateVoiceDto) {
    @IsOptional()
    @IsBoolean()
    is_default?: boolean;
}
