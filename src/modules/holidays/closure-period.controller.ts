import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ClosurePeriodService } from './closure-period.service';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/shared/pipes/zod.validation.pipe';
import { CreateClosurePeriodDto } from './dto/create-closure-period.dto';
import { ClosurePeriodQuerySchema, ClosurePeriodQueryType } from './dto/closure-period-query.schema';
import { UpdateClosurePeriodDto } from './dto/update-closure-period.dto';

@Controller('closure-periods')
export class ClosurePeriodController {
  constructor(private readonly closurePeriodService: ClosurePeriodService) { }

  @Post()
  @UseGuards(JwtGuard)
  create(@CurrentUser('account_uuid') account_uuid: string, @Body() createClosurePeriodDto: CreateClosurePeriodDto) {
    return this.closurePeriodService.create(account_uuid, createClosurePeriodDto);
  }

  @Get()
  @UseGuards(JwtGuard)
  findAll(@CurrentUser('account_uuid') account_uuid: string, @Query(new ZodValidationPipe(ClosurePeriodQuerySchema)) query: ClosurePeriodQueryType) {
    return this.closurePeriodService.findAll(account_uuid, query);
  }

  @Get(':uuid')
  @UseGuards(JwtGuard)
  findOne(@CurrentUser('account_uuid') account_uuid: string, @Param('uuid') uuid: string) {
    return this.closurePeriodService.findOne(account_uuid, uuid);
  }

  @Patch(':uuid')
  @UseGuards(JwtGuard)
  update(@CurrentUser('account_uuid') account_uuid: string, @Param('uuid') uuid: string, @Body() updateHolidayDto: UpdateClosurePeriodDto) {
    return this.closurePeriodService.update(account_uuid, uuid, updateHolidayDto);
  }

  @Delete(':uuid')
  @UseGuards(JwtGuard)
  remove(@CurrentUser('account_uuid') account_uuid: string, @Param('uuid') uuid: string) {
    return this.closurePeriodService.remove(account_uuid, uuid);
  }
}
