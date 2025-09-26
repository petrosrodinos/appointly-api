import { Injectable, Logger } from '@nestjs/common';
import { BookingConfirmationData, BookingConfirmationEmail } from '../interfaces/booking-confirmation.interface';
import { EmailConfig } from '@/shared/config/email';
import { TemplateService } from '../utils/templates.utils';
import { CreateEmail } from '../interfaces/mail.interfaces';
import { SendGridAdapter } from '../sendgrid/sendgrid.adapter';

@Injectable()
export class BookingEmailService {
    private readonly logger = new Logger(BookingEmailService.name);

    constructor(
        private templateService: TemplateService,
        private sendgridAdapter: SendGridAdapter,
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

            await this.sendBookingConfirmationEmail(emailData);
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

            await this.sendBookingConfirmationEmail(emailData);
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

            await this.sendBookingConfirmationEmail(emailData);
        } catch (error) {
            this.logger.error(`Failed to send booking cancellation email to ${clientEmail}:`, error);
            throw error;
        }
    }


    async sendBookingCompletion(
        bookingData: BookingConfirmationData,
        clientEmail: string,
        subject?: string
    ): Promise<void> {
        try {
            const emailData: BookingConfirmationEmail = {
                to: clientEmail,
                subject: subject || `Booking Completed - ${bookingData.service.name}`,
                from: EmailConfig.email_addresses.confirmation,
                template_data: bookingData
            };

            await this.sendBookingConfirmationEmail(emailData);
        } catch (error) {
            this.logger.error(`Failed to send booking completion email to ${clientEmail}:`, error);
            throw error;
        }
    }


    public async sendBookingConfirmationEmail(emailData: BookingConfirmationEmail) {

        try {
            const html = await this.templateService.renderBookingConfirmation(emailData.template_data);

            const emailPayload: CreateEmail = {
                to: emailData.to,
                subject: emailData.subject,
                from: emailData.from,
                html: html,
            };

            return await this.sendgridAdapter.sendEmail(emailPayload);
        } catch (error) {
            this.logger.error('Failed to send booking confirmation email:', error);
            throw new Error('Failed to send booking confirmation email');
        }
    }
}
