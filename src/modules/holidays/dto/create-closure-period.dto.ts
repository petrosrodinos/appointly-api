import { IsString, IsOptional, IsUUID, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateClosurePeriodDto {
    @ApiProperty({
        description: 'Service UUID for service-specific closure period (optional)',
        example: '123e4567-e89b-12d3-a456-426614174001',
        required: false
    })
    @IsOptional()
    @IsUUID()
    service_uuid?: string;

    @ApiProperty({
        description: 'Account UUID for employee closure period',
        example: '123e4567-e89b-12d3-a456-426614174001',
        required: true
    })
    @IsUUID()
    @IsOptional()
    account_uuid?: string;

    @ApiProperty({
        description: 'Start date of the closure period (YYYY-MM-DD format)',
        example: '2024-12-25'
    })
    @IsString()
    date_from: string;

    @ApiProperty({
        description: 'End date of the closure period (YYYY-MM-DD format)',
        example: '2024-12-26',
        required: false
    })
    @IsOptional()
    @IsString()
    date_to?: string;

    @ApiProperty({
        description: 'Start time of the closure period (HH:MM format)',
        example: '09:00',
        required: false
    })
    @IsOptional()
    @IsString()
    time_from?: string;

    @ApiProperty({
        description: 'End time of the closure period (HH:MM format)',
        example: '17:00',
        required: false
    })
    @IsOptional()
    @IsString()
    time_to?: string;

    @ApiProperty({
        description: 'Description of the closure period',
        example: 'Christmas Day - Office Closed',
        required: false
    })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiProperty({
        description: 'Enabled status of the closure period',
        example: true,
        required: false
    })
    @IsBoolean()
    @IsOptional()
    enabled?: boolean;
}
