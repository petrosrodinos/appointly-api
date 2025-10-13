import { PartialType } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class UpdateChatDto {
    @IsString()
    @IsOptional()
    title?: string;
}

export class UpdateChatMessageDto {
    @IsString()
    @IsOptional()
    content?: string;
}
