import { IsString, IsOptional, IsInt, IsEnum, IsObject } from 'class-validator';
import { BookingStatus, BookingStatuses } from '../interfaces/booking.interface';

export class CreateBookingDto {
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

    @IsInt()
    price: number;

    @IsOptional()
    @IsObject()
    meta?: any;
}
