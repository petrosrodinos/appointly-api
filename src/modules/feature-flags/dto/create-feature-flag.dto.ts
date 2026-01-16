import { IsString, IsOptional, IsBoolean, IsDateString, IsObject, MinLength, IsArray, IsIn } from 'class-validator';
import { AuthRole } from 'generated/prisma';

export class CreateFeatureFlagDto {
    @IsString()
    @MinLength(1)
    key: string;

    @IsString()
    @MinLength(1)
    name: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsBoolean()
    enabled?: boolean;

    @IsOptional()
    @IsBoolean()
    maintenance?: boolean;

    @IsOptional()
    @IsString()
    message?: string;

    @IsOptional()
    @IsDateString()
    start_date_time?: string;

    @IsOptional()
    @IsDateString()
    end_date_time?: string;

    @IsOptional()
    @IsObject()
    metadata?: any;

    @IsOptional()
    @IsArray()
    @IsIn(Object.values(AuthRole), { each: true })
    roles?: AuthRole[];
}
