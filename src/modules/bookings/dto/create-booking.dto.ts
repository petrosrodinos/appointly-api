import { IsString, IsOptional, IsEnum, IsObject, IsNumber, IsBoolean } from 'class-validator';
import { BookingStatus, BookingStatuses } from '../interfaces/booking.interface';
import { LocationType, PaymentType, MessageChannel } from 'generated/prisma/client';

export class CreateBookingFromProviderDto {
    @IsString()
    service_uuid: string;

    @IsString()
    client_uuid: string;

    @IsString()
    @IsOptional()
    employee_uuid?: string;

    @IsString()
    date: string;

    @IsString()
    start_time: string;

    @IsNumber()
    price: number;

    @IsString()
    location_type: LocationType;

    @IsString()
    payment_type: PaymentType;

    @IsString()
    @IsOptional()
    city?: string;

    @IsString()
    @IsOptional()
    address?: string;

    @IsString()
    @IsOptional()
    area?: string;

    @IsString()
    zip_code?: string;

    @IsNumber()
    duration: number;

    @IsOptional()
    @IsEnum(BookingStatuses)
    status?: BookingStatus;

    @IsString()
    @IsOptional()
    confirmation_message_channel?: MessageChannel;

    @IsOptional()
    @IsBoolean()
    check_availability?: boolean = true;

    @IsOptional()
    @IsString()
    client_notes?: string;

    @IsOptional()
    @IsString()
    provider_notes?: string;

    @IsOptional()
    @IsObject()
    meta?: any;
}


export class CreateBookingFromClientDto {
    @IsString()
    service_uuid: string;

    @IsOptional()
    @IsString()
    employee_uuid?: string;

    @IsString()
    date: string;

    @IsString()
    start_time: string;

    @IsOptional()
    @IsString()
    client_notes?: string;

    @IsString()
    location_type: LocationType;

    @IsString()
    payment_type: PaymentType;

    @IsString()
    city?: string;

    @IsString()
    address?: string;

    @IsString()
    area?: string;

    @IsString()
    zip_code?: string;

    @IsString()
    first_name: string;

    @IsString()
    last_name: string;

    @IsString()
    phone?: string;

    @IsString()
    @IsOptional()
    phone_country_code?: string;

    @IsString()
    email?: string;

    @IsString()
    confirmation_message_channel: MessageChannel;

    @IsString()
    client_timezone?: string;

    @IsOptional()
    @IsString()
    promotion_code_uuid?: string;

    @IsOptional()
    @IsObject()
    meta?: any;
}

export class UpdateBookingStatusDto {

    @IsEnum(BookingStatuses)
    status: BookingStatus;

    @IsOptional()
    @IsString()
    provider_status_change_description?: string;


}

export class UpdateBookingClientDto {
    @IsOptional()
    @IsString()
    client_notes?: string;

    @IsEnum(BookingStatuses)
    status: BookingStatus;

    @IsOptional()
    @IsString()
    client_status_change_description?: string;
}