import { Account, Booking, Service, MessageChannel } from "generated/prisma";

export interface BookingNotificationsData {
    booking: Booking;
    service: Service;
    provider: Account;
    client: Account;
    subject?: string;
}

export interface ClientChatMessageNotificationsData {
    content: string;
    provider: Account;
    recipient: Account;
    confirmation_message_channel: MessageChannel;
}