import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AnalyticsEventType } from 'generated/prisma';

export class AnalyticsEvent {
    @ApiProperty({ description: 'Analytics event ID' })
    id: number;

    @ApiProperty({ description: 'Analytics event UUID' })
    uuid: string;

    @ApiProperty({ description: 'Provider UUID' })
    provider_uuid: string;

    @ApiPropertyOptional({ description: 'Service UUID' })
    service_uuid?: string;

    @ApiPropertyOptional({ description: 'Booking UUID' })
    booking_uuid?: string;

    @ApiProperty({ enum: AnalyticsEventType, description: 'Analytics event type' })
    type: AnalyticsEventType;

    @ApiPropertyOptional({ description: 'Event metadata' })
    metadata?: any;

    @ApiProperty({ description: 'Created at timestamp' })
    created_at: Date;

    @ApiProperty({ description: 'Updated at timestamp' })
    updated_at: Date;
}
