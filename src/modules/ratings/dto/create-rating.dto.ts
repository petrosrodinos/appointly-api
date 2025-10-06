import { IsString, IsOptional, IsNumber, Min, Max } from 'class-validator';

export class CreateRatingDto {
    @IsString()
    booking_uuid: string;

    @IsNumber()
    @Min(0)
    @Max(5)
    punctuality: number;

    @IsNumber()
    @Min(0)
    @Max(5)
    friendliness: number;

    @IsNumber()
    @Min(0)
    @Max(5)
    professionalism: number;

    @IsNumber()
    @Min(0)
    @Max(5)
    experience: number;

    @IsNumber()
    @Min(0)
    @Max(5)
    trustworthiness: number;

    @IsString()
    @IsOptional()
    comment?: string;

    @IsString()
    @IsOptional()
    response?: string;
}
