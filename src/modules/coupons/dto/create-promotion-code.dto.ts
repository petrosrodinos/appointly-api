import {
    IsString,
    IsOptional,
    IsInt,
    IsPositive,
    IsObject,
    IsDefined,
    ValidateNested,
    IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';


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
    @IsInt()
    @IsPositive()
    minimum_amount?: number;

    @IsOptional()
    @IsString()
    minimum_amount_currency?: string;

    @IsOptional()
    @IsBoolean()
    first_time_transaction?: boolean;

    @IsOptional()
    @IsObject()
    metadata?: Record<string, string>;
}
