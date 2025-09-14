import { Injectable, Logger } from "@nestjs/common";
import { SendGridAdapter } from "./sendgrid/sendgrid.adapter";
import { CreateContact, CreateEmail } from "./mail.interfaces";
import { TemplateService } from "./services/template.service";
import { BookingConfirmationEmail } from "./interfaces/booking-confirmation.interface";

@Injectable()
export class MailIntegrationService {

    private readonly logger = new Logger(MailIntegrationService.name);

    constructor(
        private sendgridAdapter: SendGridAdapter,
        private templateService: TemplateService
    ) {
    }

    public async sendEmail(create_email: CreateEmail) {

        try {
            return await this.sendgridAdapter.sendEmail(create_email);
        } catch (error) {
            this.logger.error(error);
            throw new Error(error);
        }
    }

    public async createList(name: string) {
        try {
            return await this.sendgridAdapter.createList(name);
        } catch (error) {
            this.logger.error(error);
            throw new Error(error);
        }
    }


    public async getLists(): Promise<any> {
        try {
            return await this.sendgridAdapter.getLists();
        } catch (error) {
            this.logger.error(error);
            throw new Error(error);
        }
    }

    public async createContact(data: CreateContact) {
        try {
            return await this.sendgridAdapter.createContact(data);
        } catch (error) {
            this.logger.error(error);
            throw new Error(error);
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

    public async renderTemplate(templateName: string, data: any): Promise<string> {
        try {
            return await this.templateService.renderTemplate(templateName, data);
        } catch (error) {
            this.logger.error(`Failed to render template ${templateName}:`, error);
            throw new Error(`Failed to render template ${templateName}`);
        }
    }
}