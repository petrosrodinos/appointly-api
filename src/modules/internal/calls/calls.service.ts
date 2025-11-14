import { Injectable } from '@nestjs/common';
import { CreateCallDto } from './dto/create-call.dto';
import { CallsService } from '@/integrations/notifications/twillio/services/calls.service';

@Injectable()
export class TestCallsService {

  constructor(
    private readonly callsService: CallsService
  ) { }

  create(createCallDto: CreateCallDto) {
    try {
      return this.callsService.makeCall(createCallDto);
    } catch (error) {
      throw new Error(error);
    }
  }


}
