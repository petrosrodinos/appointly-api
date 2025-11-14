import { Injectable } from '@nestjs/common';
import { CreateSmDto } from './dto/create-sm.dto';
import { SmsIntegrationService } from './../../../integrations/notifications/sms/services/sms.service';

@Injectable()
export class SmsService {

  constructor(
    private readonly smsService: SmsIntegrationService
  ) { }

  create(createSmDto: CreateSmDto) {
    try {
      return this.smsService.sendSms(createSmDto);
    } catch (error) {
      throw new Error(error);
    }
  }


}
