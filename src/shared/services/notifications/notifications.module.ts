import { Module } from "@nestjs/common";
import { BookingNotificationsService } from "./services/booking-notifications.service";
import { EmailServiceModule } from "../email/email-service.module";
import { SmsServiceModule } from "../sms/sms-service.module";
import { ChatNotificationsService } from "./services/chat-notifications.service";

@Module({
    imports: [EmailServiceModule, SmsServiceModule],
    providers: [BookingNotificationsService, ChatNotificationsService],
    exports: [BookingNotificationsService, ChatNotificationsService],
})
export class NotificationsServiceModule { }