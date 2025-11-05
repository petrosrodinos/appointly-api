import {
    IsString,
    IsOptional,
    IsInt,
    IsPositive,
    IsObject,
    IsDefined,
    ValidateNested,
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
    @IsString()
    first_time_transaction?: boolean;
}

export class CreatePromotionCodeDto {

    @IsDefined()
    @IsString()
    code!: string;

    @IsOptional()
    @IsInt()
    @IsPositive()
    max_redemptions?: number;

    @IsOptional()
    @IsInt()
    @IsPositive()
    expires_at?: number;

    @IsOptional()
    @ValidateNested()
    @Type(() => PromotionCodeRestrictionsDto)
    restrictions?: PromotionCodeRestrictionsDto;

    @IsOptional()
    @IsObject()
    metadata?: Record<string, string>;
}
