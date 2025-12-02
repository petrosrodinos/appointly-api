import { Controller, Post, Body, Param } from '@nestjs/common';
import { CallsService } from './calls.service';

@Controller('calls')
export class CallsController {
  constructor(
    private readonly callsService: CallsService
  ) { }

  @Post('webhook/:campaign_uuid')
  async webhook(@Body() body: any, @Param('campaign_uuid') campaign_uuid: string) {
    try {
      return await this.callsService.handleCampaignCallWebhook(body, campaign_uuid);
    } catch (error) {
      throw error;
    }
  }

}
