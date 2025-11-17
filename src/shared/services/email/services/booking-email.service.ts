import { Injectable, Logger } from '@nestjs/common';
import { EmailConfig } from '@/shared/config/email';
import { CreateEmail, EmailTemplates } from '@/integrations/notifications/sendgrid/interfaces/mail.interfaces';
import { TemplateService } from '@/integrations/notifications/sendgrid/utils/templates.utils';
import { MailService } from '@/integrations/notifications/sendgrid/services/mail.service';
import { BookingConfirmationData } from '../interfaces/booking-confirmation.interface';

@Injectable()
export class BookingEmailService {
    private readonly logger = new Logger(BookingEmailService.name);

    constructor(
        private templateService: TemplateService,
        private mailService: MailService,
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

            return await this.mailService.sendEmail(emailPayload);

        } catch (error) {
            this.logger.error(`Failed to send booking confirmation email to ${clientEmail}:`, error.message);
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

            return await this.mailService.sendEmail(emailPayload);
        } catch (error) {
            this.logger.error(`Failed to send booking update email to ${clientEmail}:`, error.message);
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

            return await this.mailService.sendEmail(emailPayload);
        } catch (error) {
            this.logger.error(`Failed to send booking cancellation email to ${clientEmail}:`, error.message);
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

            return await this.mailService.sendEmail(emailPayload);
        } catch (error) {
            this.logger.error(`Failed to send booking completion email to ${clientEmail}:`, error.message);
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

            return await this.mailService.sendEmail(emailPayload);

        } catch (error) {
            this.logger.error(`Failed to send booking confirmation email to ${clientEmail}:`, error.message);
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

            return await this.mailService.sendEmail(emailPayload);
        } catch (error) {
            this.logger.error(`Failed to send booking cancellation email to ${clientEmail}:`, error.message);
            throw error;
        }
    }
}
