import { IsNumber, IsOptional } from 'class-validator';

export class UpdateCampaignMetricsDto {
    @IsOptional()
    @IsNumber()
    sent_count?: number;

    @IsOptional()
    @IsNumber()
    delivered_count?: number;

    @IsOptional()
    @IsNumber()
    opened_count?: number;

    @IsOptional()
    @IsNumber()
    clicked_count?: number;

    @IsOptional()
    @IsNumber()
    failed_count?: number;
}

