import { IsString, IsOptional, IsEnum, IsArray, IsBoolean } from 'class-validator';
import { ChatMessageType, ChatParticipantRole, ChatType } from 'generated/prisma';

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

export class CreateClientChatDto {

    @IsString()
    client_uuid: string;

    @IsString()
    provider_uuid: string;

}

export class CreateChatMessageDto {
    @IsString()
    @IsOptional()
    content?: string;

    @IsEnum(ChatMessageType)
    @IsOptional()
    type?: ChatMessageType;

    @IsOptional()
    @IsString()
    email_subject?: string;

    @IsOptional()
    @IsBoolean()
    human_chat_request?: boolean;
}

export class CreateClientChatMessageDto {
    @IsString()
    @IsOptional()
    content?: string;

    @IsEnum(ChatMessageType)
    @IsOptional()
    type?: ChatMessageType;

    @IsOptional()
    @IsBoolean()
    human_chat_request?: boolean;

    @IsOptional()
    @IsString()
    sender_uuid?: string;
}

export class CreateLandingPageMessageDto {

    @IsOptional()
    @IsString()
    first_name: string;

    @IsOptional()
    @IsString()
    last_name: string;

    @IsOptional()
    @IsString()
    email: string;

    @IsOptional()
    @IsString()
    phone: string;

    @IsOptional()
    @IsString()
    phone_country_code: string;

    @IsOptional()
    @IsString()
    content: string;

    @IsString()
    provider_uuid: string;

    @IsOptional()
    @IsString()
    client_uuid?: string;

    @IsOptional()
    @IsBoolean()
    human_chat_request?: boolean;

    @IsOptional()
    @IsString()
    confirmation_message_channel: 'EMAIL' | 'SMS';
}

export class UpdateChatParticipantDto {
    @IsString()
    @IsOptional()
    last_read_at?: string;

    @IsOptional()
    notifications?: boolean;

    @IsOptional()
    @IsEnum(ChatParticipantRole)
    role?: ChatParticipantRole;
}
