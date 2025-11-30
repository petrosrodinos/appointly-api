import { BadRequestException, Injectable } from "@nestjs/common";
import { BookingEmailService } from "../../email/services/booking-email.service";
import { BookingSmsService } from "../../sms/services/booking-sms.service";
import { BookingNotificationsData, ClientChatMessageNotificationsData } from "../interfaces/booking-notifications.interfaces";
import { MessageChannel } from "generated/prisma";
import { BookingEmailUtils } from "../../email/utils/booking-email.utils";
import { ChatMessageUtils } from "../../email/utils/chat-message.utils";
import { ChatMessageSmsService } from "../../sms/services/chat-message-sms.service";
import { ChatMessageEmailService } from "../../email/services/chat-message-email.service";

@Injectable()
export class BookingNotificationsService {
    constructor(
        private readonly bookingEmailService: BookingEmailService,
        private readonly bookingSmsService: BookingSmsService,
        private readonly chatMessageEmailService: ChatMessageEmailService,
        private readonly chatMessageSmsService: ChatMessageSmsService,
    ) { }

    async sendClientBookingConfirmation(payload: BookingNotificationsData): Promise<void> {

        try {
            const { booking, service, provider, client } = payload;

            const bookingData = BookingEmailUtils.buildBookingConfirmationData(
                booking,
                service,
                provider,
                client,
            );

            if (booking.confirmation_message_channel === MessageChannel.EMAIL && client.email) {

                await this.bookingEmailService.sendClientBookingConfirmation(
                    bookingData,
                    client.email,
                    `Booking Created - ${service.name}`
                );
            }

            if (booking.confirmation_message_channel === MessageChannel.SMS && client.phone) {
                await this.bookingSmsService.sendClientBookingConfirmation(
                    bookingData,
                    client.phone,
                );
            }
        } catch (error) {
            throw new BadRequestException('Failed to send booking confirmation to client', error.message);
        }
    }

    async sendProviderBookingConfirmation(payload: BookingNotificationsData): Promise<void> {
        try {
            const { booking, service, provider, client } = payload;

            const bookingData = BookingEmailUtils.buildBookingConfirmationData(
                booking,
                service,
                provider,
                client,
            );

            await this.bookingEmailService.sendProviderBookingCreation(
                bookingData,
                provider.email,
                `Booking Created - ${service.name}`
            );
        } catch (error) {
            throw new BadRequestException('Failed to send booking creation to provider', error.message);
        }
    }

    async sendClientBookingUpdate(payload: BookingNotificationsData): Promise<void> {
        try {

            const { booking, service, provider, client } = payload;

            const bookingData = BookingEmailUtils.buildBookingConfirmationData(
                booking,
                service,
                provider,
                client,
            );

            if (booking.confirmation_message_channel === MessageChannel.EMAIL && client.email) {
                await this.bookingEmailService.sendClientBookingUpdate(
                    bookingData,
                    client.email,
                    `Booking Updated - ${service.name}`
                );
            }

            if (booking.confirmation_message_channel === MessageChannel.SMS && client.phone) {
                await this.bookingSmsService.sendClientBookingUpdate(
                    bookingData,
                    client.phone,
                );
            }
        } catch (error) {
            throw new BadRequestException('Failed to send booking update to client', error.message);
        }
    }

    async sendClientBookingCancellation(payload: BookingNotificationsData): Promise<void> {
        try {

            const { booking, service, provider, client, subject } = payload;

            const bookingData = BookingEmailUtils.buildBookingConfirmationData(
                booking,
                service,
                provider,
                client,
            );

            if (booking.confirmation_message_channel === MessageChannel.EMAIL && client.email) {

                await this.bookingEmailService.sendClientBookingCancellation(
                    bookingData,
                    client.email,
                    subject || `Booking Cancelled - ${service.name}`
                );
            }

            if (booking.confirmation_message_channel === MessageChannel.SMS && client.phone) {
                await this.bookingSmsService.sendClientBookingCancellation(
                    bookingData,
                    client.phone,
                );
            }

        } catch (error) {
            throw new BadRequestException('Failed to send booking cancellation to client', error.message);
        }
    }

    async sendProviderBookingCancellation(payload: BookingNotificationsData): Promise<void> {
        try {

            const { booking, service, provider, client } = payload;

            const bookingData = BookingEmailUtils.buildBookingConfirmationData(
                booking,
                service,
                provider,
                client,
            );

            await this.bookingEmailService.sendProviderBookingCancellation(
                bookingData,
                provider.email,
                `Booking Cancelled - ${service.name}`
            );

        } catch (error) {
            throw new BadRequestException('Failed to send booking cancellation to provider', error.message);
        }
    }

    async sendClientBookingCompletion(payload: BookingNotificationsData): Promise<void> {
        try {
            const { booking, service, provider, client } = payload;

            const bookingData = BookingEmailUtils.buildBookingConfirmationData(
                booking,
                service,
                provider,
                client,
            );

            if (booking?.confirmation_message_channel === MessageChannel.EMAIL && client.email) {
                await this.bookingEmailService.sendClientBookingCompletion(
                    bookingData,
                    client.email,
                    `Booking Completed - ${service.name}`
                );
            }

            if (booking.confirmation_message_channel === MessageChannel.SMS && client.phone) {
                await this.bookingSmsService.sendClientBookingCompletion(
                    bookingData,
                    client.phone,
                );
            }

        } catch (error) {
            throw new BadRequestException('Failed to send booking completion to client', error.message);
        }
    }

    async sendClientChatMessageConfirmation(payload: ClientChatMessageNotificationsData): Promise<void> {

        try {

            const { content, provider, recipient, confirmation_message_channel } = payload;

            const chatMessageData = ChatMessageUtils.buildChatMessageData(
                {
                    content,
                    provider,
                    recipient,
                }
            );

            if (confirmation_message_channel === MessageChannel.EMAIL && recipient.email) {
                await this.chatMessageEmailService.sendClientMessageConfirmation(chatMessageData);
            }
            if (confirmation_message_channel === MessageChannel.SMS && recipient.phone) {
                await this.chatMessageSmsService.sendClientMessageConfirmation(chatMessageData);
            }

        } catch (error) {
            throw new BadRequestException('Failed to send chat message confirmation to client', error.message);
        }
    }
}   