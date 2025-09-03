import { IsString, IsBoolean, IsOptional, IsInt, Min, Max } from 'class-validator';

export class CreateOpeningHourDto {

    @IsString()
    day: string;

    @IsString()
    open_time: string;

    @IsString()
    close_time: string;

    @IsOptional()
    @IsBoolean()
    enabled?: boolean;

    @IsOptional()
    @IsInt()
    @Min(1)
    slots?: number;

    @IsOptional()
    @IsString()
    service_uuid?: string;
}
