import { Injectable, Logger } from '@nestjs/common';
import { BookingConfirmationData, BookingConfirmationEmail } from '../interfaces/booking-confirmation.interface';
import { EmailConfig } from '@/shared/config/email';
import { TemplateService } from '../utils/templates.utils';
import { CreateEmail, EmailTemplates } from '../interfaces/mail.interfaces';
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

            const html = await this.templateService.renderTemplate(EmailTemplates.BOOKING_CONFIRMATION, bookingData);

            const emailPayload: CreateEmail = {
                to: clientEmail,
                subject: subject || `Booking Confirmation - ${bookingData.service.name}`,
                from: EmailConfig.email_addresses.confirmation,
                html: html,
            };

            return await this.sendgridAdapter.sendEmail(emailPayload);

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
            const html = await this.templateService.renderTemplate(EmailTemplates.BOOKING_UPDATE, bookingData);

            const emailPayload: CreateEmail = {
                to: clientEmail,
                subject: subject || `Booking Update - ${bookingData.service.name}`,
                from: EmailConfig.email_addresses.confirmation,
                html: html,
            };

            return await this.sendgridAdapter.sendEmail(emailPayload);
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
            const html = await this.templateService.renderTemplate(EmailTemplates.BOOKING_CANCELLATION, bookingData);

            const emailPayload: CreateEmail = {
                to: clientEmail,
                subject: subject || `Booking Cancellation - ${bookingData.service.name}`,
                from: EmailConfig.email_addresses.confirmation,
                html: html,
            };

            return await this.sendgridAdapter.sendEmail(emailPayload);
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
            const html = await this.templateService.renderTemplate(EmailTemplates.BOOKING_COMPLETION, bookingData);

            const emailPayload: CreateEmail = {
                to: clientEmail,
                subject: subject || `Booking Completion - ${bookingData.service.name}`,
                from: EmailConfig.email_addresses.confirmation,
                html: html,
            };

            return await this.sendgridAdapter.sendEmail(emailPayload);
        } catch (error) {
            this.logger.error(`Failed to send booking completion email to ${clientEmail}:`, error);
            throw error;
        }
    }


}
