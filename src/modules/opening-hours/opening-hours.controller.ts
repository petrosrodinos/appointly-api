import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { OpeningHoursService } from './opening-hours.service';
import { CreateOpeningHourDto } from './dto/create-opening-hour.dto';
import { UpdateOpeningHourDto } from './dto/update-opening-hour.dto';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { OpeningHourQuerySchema, OpeningHourQueryType } from './dto/opening-hour-query.schema';
import { ZodValidationPipe } from '@/shared/pipes/zod.validation.pipe';

@Controller('opening-hours')
@UseGuards(JwtGuard)
export class OpeningHoursController {
  constructor(private readonly openingHoursService: OpeningHoursService) { }

  @Post()
  @UseGuards(JwtGuard)
  create(@CurrentUser('account_uuid') account_uuid: string, @Body() createOpeningHourDto: CreateOpeningHourDto) {
    return this.openingHoursService.create(account_uuid, createOpeningHourDto);
  }

  @Get('grouped')
  findGrouped(@CurrentUser('account_uuid') account_uuid: string, @Query(new ZodValidationPipe(OpeningHourQuerySchema)) query: OpeningHourQueryType) {
    return this.openingHoursService.findGrouped(account_uuid, query);
  }


  @Get(':uuid')
  findOne(@Param('uuid') uuid: string) {
    return this.openingHoursService.findOne(uuid);
  }

  @Patch(':uuid')
  @UseGuards(JwtGuard)
  update(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string, @Body() updateOpeningHourDto: UpdateOpeningHourDto) {
    return this.openingHoursService.update(uuid, account_uuid, updateOpeningHourDto);
  }

  @Delete('account')
  @UseGuards(JwtGuard)
  removeByAccount(@CurrentUser('account_uuid') account_uuid: string) {
    return this.openingHoursService.removeByAccount(account_uuid);
  }

  @Delete(':uuid')
  @UseGuards(JwtGuard)
  remove(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.openingHoursService.remove(uuid, account_uuid);
  }


}
