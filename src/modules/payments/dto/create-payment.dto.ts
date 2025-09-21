import { IsEnum, IsNumber, IsObject, IsOptional, IsString } from "class-validator";
import { PaymentStatus } from "generated/prisma";

export class CreatePaymentDto {

    @IsString()
    booking_uuid: string;

    @IsString()
    client_uuid: string;

    @IsNumber()
    amount: number;

    @IsObject()
    @IsOptional()
    metadata: any;

    @IsEnum(PaymentStatus)
    status: PaymentStatus;

}
