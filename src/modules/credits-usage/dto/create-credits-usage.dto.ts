import { IsNumber, IsPositive, IsOptional, IsString } from "class-validator";
import { CreditsUsageContext, CreditsUsageType } from "generated/prisma";

export class CreditsUsageDto {
    @IsNumber()
    @IsPositive()
    amount: number;

    @IsString()
    @IsOptional()
    type?: CreditsUsageType;

    @IsString()
    @IsOptional()
    context?: CreditsUsageContext;

    @IsNumber()
    @IsOptional()
    tokens?: number;
}

export class AddCreditsDto {
    @IsNumber()
    @IsPositive()
    amount: number;

    @IsString()
    @IsOptional()
    type?: CreditsUsageType;
}
