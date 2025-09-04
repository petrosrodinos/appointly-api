import { IsString, IsNumber, IsOptional, IsBoolean, IsArray, IsUUID, Min, IsEnum } from 'class-validator';
import { LocationType, PaymentType } from 'generated/prisma';

export class CreateServiceDto {
    @IsUUID()
    account_uuid: string;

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
