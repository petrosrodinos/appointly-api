import { LocationType, MessageChannel, PaymentType } from 'generated/prisma/client';
import { BookingStatus } from '../interfaces/booking.interface';
import { ProviderEmployee } from '@/modules/provider-employees/entities/provider-employee.entity';

export class Booking {
    id: number;
    uuid: string;
    service_uuid: string;
    provider_uuid: string;
    client_uuid: string;
    employee_uuid: string;
    date: string;
    start_time: string;
    end_time: string;
    start_at: Date;
    end_at: Date;
    client_timezone: string;
    provider_timezone: string;
    status: BookingStatus;
    client_notes?: string;
    provider_notes?: string;
    provider_status_change_description?: string;
    client_status_change_description?: string;
    location_type: LocationType;
    city?: string;
    address?: string;
    area?: string;
    payment_type: PaymentType;
    price: number;
    duration: number;
    confirmation_message_channel: MessageChannel;
    status_change_description?: string;
    employee?: ProviderEmployee;
    meta?: any;
    created_at: Date;
    updated_at: Date;
}
