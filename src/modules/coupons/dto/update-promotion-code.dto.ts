import {
    IsOptional,
    IsBoolean,
    IsObject,
    ValidateNested,
    IsInt,
    IsPositive,
    IsString,
} from 'class-validator';
import { Type } from 'class-transformer';

class PromotionCodeRestrictionsDto {
    @IsOptional()
    @IsInt()
    @IsPositive()
    minimum_amount?: number;

    @IsOptional()
    @IsString()
    minimum_amount_currency?: string;

    @IsOptional()
    @IsBoolean()
    first_time_transaction?: boolean;
}

export class UpdatePromotionCodeDto {
    @IsOptional()
    @IsBoolean()
    active?: boolean;

    @IsOptional()
    @ValidateNested()
    @Type(() => PromotionCodeRestrictionsDto)
    restrictions?: PromotionCodeRestrictionsDto;

    @IsOptional()
    @IsObject()
    metadata?: Record<string, string>;
}
