import { IsString, IsOptional, IsEnum, IsArray } from 'class-validator';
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
}

export class CreateClientChatMessageDto {
    @IsString()
    @IsOptional()
    content?: string;

    @IsEnum(ChatMessageType)
    @IsOptional()
    type?: ChatMessageType;

    @IsOptional()
    @IsString()
    sender_uuid?: string;
}

export class CreateLandingPageMessageDto {

    @IsString()
    first_name: string;

    @IsString()
    last_name: string;

    @IsString()
    email: string;

    @IsString()
    phone: string;

    @IsString()
    content: string;

    @IsString()
    provider_uuid: string;

    @IsString()
    confirmation_message_provider?: 'email' | 'sms';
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
