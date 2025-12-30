import { IsString, IsOptional, IsEnum, IsObject, IsBoolean, IsDateString } from 'class-validator';
import { CampaignType, MessageChannel, CampaignStatus, SegmentType } from 'generated/prisma';

export class CreateCampaignDto {
    @IsString()
    name: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsString()
    subject: string;

    @IsString()
    content: string;

    @IsString()
    @IsOptional()
    original_template_uuid: string;

    @IsOptional()
    @IsString()
    voice_uuid?: string;

    @IsOptional()
    @IsString()
    service_uuid?: string;

    @IsEnum(CampaignType)
    type: CampaignType;

    @IsEnum(MessageChannel)
    channel: MessageChannel;

    @IsEnum(CampaignStatus)
    status: CampaignStatus;

    @IsEnum(SegmentType)
    segment_type: SegmentType;

    @IsOptional()
    @IsObject()
    filters?: any;

    @IsOptional()
    @IsString()
    html_content?: string;

    @IsOptional()
    @IsDateString()
    send_at?: string;

    @IsOptional()
    @IsBoolean()
    recurring?: boolean;

    @IsOptional()
    @IsString()
    recurring_rule?: string;

    @IsOptional()
    @IsObject()
    metadata?: any;

    @IsOptional()
    @IsBoolean()
    enabled?: boolean;
}
