import { Injectable } from '@nestjs/common';
import { CreateCallDto } from './dto/create-call.dto';
import { CallsIntegrationService } from '@/integrations/notifications/sms/services/calls.service';

@Injectable()
export class CallsService {

  constructor(
    private readonly callsService: CallsIntegrationService
  ) { }

  create(createCallDto: CreateCallDto) {
    try {
      return this.callsService.makeCall(createCallDto);
    } catch (error) {
      throw new Error(error);
    }
  }


}
