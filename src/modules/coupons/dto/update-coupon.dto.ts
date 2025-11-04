import { IsObject, IsOptional, IsString } from "class-validator";


export class UpdateCouponDto {
    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsObject()
    metadata?: Record<string, string>;
}