import { IsString, IsOptional, IsEnum, IsObject, IsBoolean, IsDateString } from 'class-validator';
import { CampaignType, CampaignChannel, CampaignStatus, SegmentType } from 'generated/prisma';

export class CreateCampaignDto {
    @IsString()
    name: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsString()
    service_uuid?: string;

    @IsEnum(CampaignType)
    type: CampaignType;

    @IsEnum(CampaignChannel)
    channel: CampaignChannel;

    @IsEnum(CampaignStatus)
    status: CampaignStatus;

    @IsEnum(SegmentType)
    segment_type: SegmentType;

    @IsOptional()
    @IsObject()
    filters?: any;

    @IsOptional()
    @IsString()
    subject?: string;

    @IsOptional()
    @IsString()
    message?: string;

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
}
