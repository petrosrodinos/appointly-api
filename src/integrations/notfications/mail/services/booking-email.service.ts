import { Injectable, Logger } from '@nestjs/common';
import { MailIntegrationService } from '../mail.service';
import { BookingConfirmationData, BookingConfirmationEmail } from '../interfaces/booking-confirmation.interface';
import { EmailConfig } from '@/shared/constants/email/email';

@Injectable()
export class BookingEmailService {
    private readonly logger = new Logger(BookingEmailService.name);

    constructor(
        private mailService: MailIntegrationService
    ) { }

    async sendBookingConfirmation(
        bookingData: BookingConfirmationData,
        clientEmail: string,
        subject?: string
    ): Promise<void> {
        try {
            const emailData: BookingConfirmationEmail = {
                to: clientEmail,
                subject: subject || `Booking Confirmation - ${bookingData.service.name}`,
                from: EmailConfig.email_addresses.confirmation,
                template_data: bookingData
            };

            await this.mailService.sendBookingConfirmationEmail(emailData);
            this.logger.log(`Booking confirmation email sent to ${clientEmail}`);
        } catch (error) {
            this.logger.error(`Failed to send booking confirmation email to ${clientEmail}:`, error);
            throw error;
        }
    }

    async sendBookingUpdate(
        bookingData: BookingConfirmationData,
        clientEmail: string,
        subject?: string
    ): Promise<void> {
        try {
            const emailData: BookingConfirmationEmail = {
                to: clientEmail,
                subject: subject || `Booking Update - ${bookingData.service.name}`,
                from: EmailConfig.email_addresses.confirmation,
                template_data: bookingData
            };

            await this.mailService.sendBookingConfirmationEmail(emailData);
            this.logger.log(`Booking update email sent to ${clientEmail}`);
        } catch (error) {
            this.logger.error(`Failed to send booking update email to ${clientEmail}:`, error);
            throw error;
        }
    }

    async sendBookingCancellation(
        bookingData: BookingConfirmationData,
        clientEmail: string,
        subject?: string
    ): Promise<void> {
        try {
            const emailData: BookingConfirmationEmail = {
                to: clientEmail,
                subject: subject || `Booking Cancelled - ${bookingData.service.name}`,
                from: EmailConfig.email_addresses.confirmation,
                template_data: bookingData
            };

            await this.mailService.sendBookingConfirmationEmail(emailData);
            this.logger.log(`Booking cancellation email sent to ${clientEmail}`);
        } catch (error) {
            this.logger.error(`Failed to send booking cancellation email to ${clientEmail}:`, error);
            throw error;
        }
    }
}
