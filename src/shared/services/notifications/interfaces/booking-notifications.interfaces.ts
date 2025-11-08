import { Account, Booking, Service } from "generated/prisma";

export interface BookingNotificationsData {
    booking: Booking;
    service: Service;
    provider: Account;
    client: Account;
    subject?: string;
}