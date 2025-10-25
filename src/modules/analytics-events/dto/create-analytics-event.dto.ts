import { IsString, IsOptional, IsEnum, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AnalyticsEventType } from 'generated/prisma';

export class CreateAnalyticsEventDto {
    @ApiProperty({ description: 'Provider UUID' })
    @IsString()
    provider_uuid: string;

    @ApiPropertyOptional({ description: 'Service UUID' })
    @IsOptional()
    @IsString()
    service_uuid?: string;

    @ApiPropertyOptional({ description: 'Booking UUID' })
    @IsOptional()
    @IsString()
    booking_uuid?: string;

    @ApiPropertyOptional({ description: 'Campaign UUID' })
    @IsOptional()
    @IsString()
    campaign_uuid?: string;

    @ApiProperty({ enum: AnalyticsEventType, description: 'Analytics event type' })
    @IsEnum(AnalyticsEventType)
    type: AnalyticsEventType;

    @ApiPropertyOptional({ description: 'Event metadata' })
    @IsOptional()
    @IsObject()
    metadata?: any;
}
