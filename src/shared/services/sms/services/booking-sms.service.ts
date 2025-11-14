import { Injectable, Logger } from '@nestjs/common';
import { CreateSms } from '../../../../integrations/notifications/twillio/interfaces/sms.interfaces';
import { BookingConfirmationData } from '@/shared/services/email/interfaces/booking-confirmation.interface';
import { BookingSmsUtils } from '../utils/booking-sms.utils';
import { SmsService } from '@/integrations/notifications/twillio/services/sms.service';

@Injectable()
export class BookingSmsService {
    private readonly logger = new Logger(BookingSmsService.name);

    constructor(
        private smsService: SmsService,
    ) { }


    async sendClientBookingConfirmation(
        bookingData: BookingConfirmationData,
        clientPhone: string,
    ): Promise<void> {

        try {
            const body = BookingSmsUtils.buildBookingConfirmationSms(bookingData);
            return await this.sendClientBookingSms(body, clientPhone, bookingData.provider.slug);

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

            const body = BookingSmsUtils.buildBookingCancellationSms(bookingData);
            return await this.sendClientBookingSms(body, clientPhone, bookingData.provider.slug);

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
            const body = BookingSmsUtils.buildBookingCompletionSms(bookingData);
            return await this.sendClientBookingSms(body, clientPhone, bookingData.provider.slug);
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

            const body = BookingSmsUtils.buildBookingUpdateSms(bookingData);
            return await this.sendClientBookingSms(body, clientPhone, bookingData.provider.slug);
        }
        catch (error) {
            this.logger.error(`Failed to send booking update sms to ${clientPhone}:`, error);
            throw error;
        }
    }

    async sendClientBookingSms(body: string, clientPhone: string, providerSlug: string) {

        try {
            const smsPayload: CreateSms = {
                to: `+30${clientPhone}`,
                from: providerSlug.toUpperCase(),
                body: body,
            };
            return await this.smsService.sendSms(smsPayload);
        } catch (error) {
            this.logger.error(`Failed to send booking sms to ${clientPhone}:`, error);
            throw error;
        }


    }


}
