import { IsString, IsOptional, IsEnum, IsObject } from 'class-validator';
import { MessageChannel } from 'generated/prisma';

export class CreateMessageTemplateDto {
    @IsOptional()
    @IsString()
    name?: string;

    @IsEnum(MessageChannel)
    channel: MessageChannel;

    @IsOptional()
    @IsString()
    subject?: string;

    @IsString()
    content: string;

    @IsOptional()
    @IsObject()
    metadata?: any;
}
