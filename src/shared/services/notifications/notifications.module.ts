import { Module } from "@nestjs/common";
import { BookingNotificationsService } from "./services/booking-notifications.service";
import { EmailServiceModule } from "../email/email-service.module";
import { SmsServiceModule } from "../sms/sms-service.module";

@Module({
    imports: [EmailServiceModule, SmsServiceModule],
    providers: [BookingNotificationsService],
    exports: [BookingNotificationsService],
})
export class NotificationsServiceModule { }