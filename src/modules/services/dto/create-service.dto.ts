import { IsString, IsNumber, IsOptional, IsBoolean, IsArray, Min, IsEnum } from 'class-validator';
import { LocationType, PaymentType, DurationUnit } from 'generated/prisma';

export class CreateServiceDto {
    @IsString()
    name: string;

    @IsString()
    description: string;

    @IsNumber()
    @Min(0)
    price: number;

    @IsNumber()
    @Min(1)
    slots: number;

    @IsNumber()
    @Min(1)
    duration: number;

    @IsArray()
    @IsEnum(LocationType, { each: true })
    location_types: LocationType[];

    @IsArray()
    @IsEnum(PaymentType, { each: true })
    payment_types: PaymentType[];

    @IsOptional()
    @IsEnum(DurationUnit)
    duration_unit?: DurationUnit;

    @IsOptional()
    @IsString()
    max_booking_date?: string;

    @IsOptional()
    @IsBoolean()
    require_confirmation?: boolean;

    @IsOptional()
    @IsBoolean()
    allow_employee_selection?: boolean;

    @IsOptional()
    @IsBoolean()
    visible?: boolean;
}
