import { IsString, IsOptional, IsBoolean, IsDateString, IsObject, MinLength, IsArray, IsIn, ValidateIf } from 'class-validator';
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
    @ValidateIf((o) => o.start_date_time !== null)
    @IsDateString()
    start_date_time?: string | null;

    @IsOptional()
    @ValidateIf((o) => o.end_date_time !== null)
    @IsDateString()
    end_date_time?: string | null;

    @IsOptional()
    @IsObject()
    metadata?: any;

    @IsOptional()
    @IsArray()
    @IsIn(Object.values(AuthRole), { each: true })
    roles?: AuthRole[];
}
