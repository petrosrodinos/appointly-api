import { IsString, IsOptional, IsEnum, IsArray } from 'class-validator';
import { ChatMessageType, ChatType } from 'generated/prisma';

export class CreateChatDto {
    @IsString()
    @IsOptional()
    title?: string;

    @IsEnum(ChatType)
    @IsOptional()
    type?: ChatType;

    @IsArray()
    @IsString({ each: true })
    participant_uuids: string[];
}

export class CreateChatMessageDto {
    @IsString()
    chat_uuid: string;

    @IsString()
    @IsOptional()
    content?: string;

    @IsEnum(ChatMessageType)
    @IsOptional()
    message_type?: ChatMessageType;
}

export class UpdateChatParticipantDto {
    @IsString()
    @IsOptional()
    last_read_at?: string;

    @IsOptional()
    notifications?: boolean;
}
