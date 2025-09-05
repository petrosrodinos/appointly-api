import { IsString, IsNumber, IsOptional, IsBoolean, IsArray, Min, IsEnum } from 'class-validator';
import { LocationType, PaymentType } from 'generated/prisma';

export class CreateServiceDto {
    @IsString()
    name: string;

    @IsString()
    description: string;

    @IsNumber()
    @Min(0)
    price: number;

    @IsOptional()
    @IsNumber()
    @Min(1)
    slots?: number;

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
    @IsBoolean()
    visible?: boolean;

    @IsOptional()
    @IsString()
    stripe_product_id?: string;
}
