import { Injectable, Logger } from '@nestjs/common';
import { TwillioAdapter } from '../twillio/twilio.adapter';
import { BookingConfirmationData } from '../../mail/interfaces/booking-confirmation.interface';
import { CreateSms, ShortCodeTypes } from '../interfaces/sms.interfaces';
import { BookingSmsUtils } from '../utils/booking-sms.utils';

@Injectable()
export class BookingSmsService {
    private readonly logger = new Logger(BookingSmsService.name);

    constructor(
        private twillioAdapter: TwillioAdapter,
    ) { }


    async sendClientBookingConfirmation(
        bookingData: BookingConfirmationData,
        clientPhone: string,
    ): Promise<void> {

        try {

            const smsPayload: CreateSms = {
                to: `+30${clientPhone}`,
                from: bookingData.provider.slug.toUpperCase() || ShortCodeTypes.sentify,
                body: BookingSmsUtils.buildBookingConfirmationSms(bookingData),
            };

            return await this.twillioAdapter.sendSms(smsPayload);

        } catch (error) {
            this.logger.error(`Failed to send booking confirmation sms to ${clientPhone}:`, error);
            throw error;
        }
    }

    async sendClientBookingCancellation(
        bookingData: BookingConfirmationData,
        clientPhone: string,
    ): Promise<void> {
        try {
            const smsPayload: CreateSms = {
                to: `+30${clientPhone}`,
                from: bookingData.provider.slug.toUpperCase() || ShortCodeTypes.sentify,
                body: BookingSmsUtils.buildBookingCancellationSms(bookingData),
            };
            return await this.twillioAdapter.sendSms(smsPayload);
        } catch (error) {
            this.logger.error(`Failed to send booking cancellation sms to ${clientPhone}:`, error);
            throw error;
        }
    }

    async sendClientBookingCompletion(
        bookingData: BookingConfirmationData,
        clientPhone: string,
    ): Promise<void> {
        try {
            const smsPayload: CreateSms = {
                to: `+30${clientPhone}`,
                from: bookingData.provider.slug.toUpperCase() || ShortCodeTypes.sentify,
                body: BookingSmsUtils.buildBookingCompletionSms(bookingData),
            };
            return await this.twillioAdapter.sendSms(smsPayload);
        }
        catch (error) {
            this.logger.error(`Failed to send booking completion sms to ${clientPhone}:`, error);
            throw error;
        }
    }

    async sendClientBookingUpdate(
        bookingData: BookingConfirmationData,
        clientPhone: string,
    ): Promise<void> {
        try {
            const smsPayload: CreateSms = {
                to: `+30${clientPhone}`,
                from: bookingData.provider.slug.toUpperCase() || ShortCodeTypes.sentify,
                body: BookingSmsUtils.buildBookingUpdateSms(bookingData),
            };
            return await this.twillioAdapter.sendSms(smsPayload);
        }
        catch (error) {
            this.logger.error(`Failed to send booking update sms to ${clientPhone}:`, error);
            throw error;
        }
    }


}
