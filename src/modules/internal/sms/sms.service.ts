import { Injectable } from '@nestjs/common';
import { CreateSmDto } from './dto/create-sm.dto';
import { SmsService } from '../../../integrations/notifications/twillio/services/sms.service';

@Injectable()
export class TestSmsService {

  constructor(
    private readonly smsService: SmsService
  ) { }

  create(createSmDto: CreateSmDto) {
    try {
      return this.smsService.sendSms(createSmDto);
    } catch (error) {
      throw new Error(error);
    }
  }


}
