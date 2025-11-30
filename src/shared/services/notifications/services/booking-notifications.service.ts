import { BadRequestException, Injectable } from "@nestjs/common";
import { BookingEmailService } from "../../email/services/booking-email.service";
import { BookingSmsService } from "../../sms/services/booking-sms.service";
import { BookingNotificationsData } from "../interfaces/booking-notifications.interfaces";
import { MessageChannel } from "generated/prisma";
import { BookingEmailUtils } from "../../email/utils/booking-email.utils";

@Injectable()
export class BookingNotificationsService {
    constructor(
        private readonly bookingEmailService: BookingEmailService,
        private readonly bookingSmsService: BookingSmsService,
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
                    bookingData.client.phone,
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
                    bookingData.client.phone,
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
                    bookingData.client.phone,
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
                    bookingData.client.phone,
                );
            }

        } catch (error) {
            throw new BadRequestException('Failed to send booking completion to client', error.message);
        }
    }

}   