import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AnalyticsEventsService } from './analytics-events.service';
import { CreateAnalyticsEventDto } from './dto/create-analytics-event.dto';
import { UpdateAnalyticsEventDto } from './dto/update-analytics-event.dto';
import { AnalyticsEventQuerySchema, AnalyticsEventQueryType } from './dto/analytics-event-query.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../shared/pipes/zod.validation.pipe';
import { JwtGuard } from '../../shared/guards/jwt.guard';

@ApiTags('analytics-events')
@Controller('analytics-events')
export class AnalyticsEventsController {
  constructor(private readonly analyticsEventsService: AnalyticsEventsService) { }

  @Post()
  create(@Body() createAnalyticsEventDto: CreateAnalyticsEventDto) {
    console.log("createAnalyticsEventDto", createAnalyticsEventDto);
    return this.analyticsEventsService.create(createAnalyticsEventDto);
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

  // @Patch(':uuid')
  // @UseGuards(JwtGuard)
  // update(@Param('uuid') uuid: string, @Body() updateAnalyticsEventDto: UpdateAnalyticsEventDto) {
  //   return this.analyticsEventsService.update(uuid, updateAnalyticsEventDto);
  // }

  @Delete(':uuid')
  @UseGuards(JwtGuard)
  remove(@Param('uuid') uuid: string) {
    return this.analyticsEventsService.remove(uuid);
  }
}
