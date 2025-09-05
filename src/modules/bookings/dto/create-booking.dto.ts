import { IsString, IsOptional, IsEnum, IsObject } from 'class-validator';
import { BookingStatus, BookingStatuses } from '../interfaces/booking.interface';

export class CreateBookingFromProviderDto {
    @IsString()
    service_uuid: string;

    @IsString()
    client_uuid: string;

    @IsString()
    date: string;

    @IsString()
    time: string;

    @IsOptional()
    @IsEnum(BookingStatuses)
    status?: BookingStatus;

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

    @IsString()
    provider_uuid: string;

    @IsString()
    date: string;

    @IsString()
    time: string;

    @IsOptional()
    @IsString()
    client_notes?: string;

    @IsOptional()
    @IsObject()
    meta?: any;
}
