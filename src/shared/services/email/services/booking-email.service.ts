import { Injectable, Logger } from '@nestjs/common';
import { EmailConfig } from '@/shared/config/email';
import { CreateEmail, EmailTemplates } from '@/integrations/notifications/mail/interfaces/mail.interfaces';
import { TemplateService } from '@/integrations/notifications/mail/utils/templates.utils';
import { SendGridAdapter } from '@/integrations/notifications/mail/sendgrid/sendgrid.adapter';
import { BookingConfirmationData } from '../interfaces/booking-confirmation.interface';

@Injectable()
export class BookingEmailService {
    private readonly logger = new Logger(BookingEmailService.name);

    constructor(
        private templateService: TemplateService,
        private sendgridAdapter: SendGridAdapter,
    ) { }


    async sendClientBookingConfirmation(
        bookingData: BookingConfirmationData,
        clientEmail: string,
        subject?: string
    ): Promise<void> {

        try {

            const html = await this.templateService.renderTemplate(EmailTemplates.CLIENT_BOOKING_CONFIRMATION, bookingData);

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

    async sendClientBookingUpdate(
        bookingData: BookingConfirmationData,
        clientEmail: string,
        subject?: string
    ): Promise<void> {
        try {
            const html = await this.templateService.renderTemplate(EmailTemplates.CLIENT_BOOKING_UPDATE, bookingData);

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

    async sendClientBookingCancellation(
        bookingData: BookingConfirmationData,
        clientEmail: string,
        subject?: string
    ): Promise<void> {
        try {
            const html = await this.templateService.renderTemplate(EmailTemplates.CLIENT_BOOKING_CANCELLATION, bookingData);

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


    async sendClientBookingCompletion(
        bookingData: BookingConfirmationData,
        clientEmail: string,
        subject?: string
    ): Promise<void> {
        try {
            const html = await this.templateService.renderTemplate(EmailTemplates.CLIENT_BOOKING_COMPLETION, bookingData);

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

    async sendProviderBookingCreation(
        bookingData: BookingConfirmationData,
        clientEmail: string,
        subject?: string
    ): Promise<void> {

        try {

            const html = await this.templateService.renderTemplate(EmailTemplates.PROVIDER_BOOKING_CREATION, bookingData);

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

    async sendProviderBookingCancellation(
        bookingData: BookingConfirmationData,
        clientEmail: string,
        subject?: string
    ): Promise<void> {
        try {
            const html = await this.templateService.renderTemplate(EmailTemplates.PROVIDER_BOOKING_CANCELLATION, bookingData);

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
}
