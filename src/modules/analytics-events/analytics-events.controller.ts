import { Controller, Get, Post, Body, Param, Delete, Query, UseGuards, Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AnalyticsEventsService } from './analytics-events.service';
import { CreateAnalyticsEventDto } from './dto/create-analytics-event.dto';
import { AnalyticsEventQuerySchema, AnalyticsEventQueryType } from './dto/analytics-event-query.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../shared/pipes/zod.validation.pipe';
import { JwtGuard } from '../../shared/guards/jwt.guard';
import { Roles } from '@/shared/decorators/roles.decorator';
import { AuthRoles } from '../auth/interfaces/auth.interface';
import { Response } from 'express';

@ApiTags('analytics-events')
@Controller('analytics-events')
export class AnalyticsEventsController {
  constructor(private readonly analyticsEventsService: AnalyticsEventsService) { }

  @Post()
  create(@Body() createAnalyticsEventDto: CreateAnalyticsEventDto) {
    return this.analyticsEventsService.create(createAnalyticsEventDto);
  }

  @Get('booking/email/open/:booking_uuid')
  async trackEmailOpen(@Param('booking_uuid') booking_uuid: string, @Res() res: Response) {

    await this.analyticsEventsService.trackEmailOpen(booking_uuid);

    const pixel = Buffer.from(
      'R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==',
      'base64'
    );
    res.setHeader('Content-Type', 'image/gif');
    res.setHeader('Content-Length', pixel.length);
    res.end(pixel);

  }

  @Get('campaign/email/open/:campaign_uuid')
  async trackCampaignEmailOpen(@Param('campaign_uuid') campaign_uuid: string, @Res() res: Response) {

    await this.analyticsEventsService.trackCampaignEmailOpen(campaign_uuid);

    const pixel = Buffer.from(
      'R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==',
      'base64'
    );

    res.setHeader('Content-Type', 'image/gif');
    res.setHeader('Content-Length', pixel.length);
    res.end(pixel);

  }

  @Get()
  @UseGuards(JwtGuard)
  findAll(
    @Query(new ZodValidationPipe(AnalyticsEventQuerySchema)) query: AnalyticsEventQueryType,
    @CurrentUser('account_uuid') account_uuid: string,
  ) {
    return this.analyticsEventsService.findAll(query, account_uuid);
  }

  @Get(':uuid')
  @UseGuards(JwtGuard)
  findOne(@Param('uuid') uuid: string) {
    return this.analyticsEventsService.findOne(uuid);
  }


  @Delete(':uuid')
  @UseGuards(JwtGuard)
  @Roles(AuthRoles.ADMIN)
  remove(@Param('uuid') uuid: string) {
    return this.analyticsEventsService.remove(uuid);
  }
}
