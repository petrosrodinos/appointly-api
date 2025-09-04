import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ServicesService } from './services.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/shared/pipes/zod.validation.pipe';
import { ServicesQuerySchema, ServicesQueryType } from './dto/services-query.schema';
import { JwtGuard } from '@/shared/guards/jwt.guard';

@Controller('services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) { }

  @Post()
  @UseGuards(JwtGuard)
  create(@CurrentUser('account_uuid') account_uuid: string, @Body() createServiceDto: CreateServiceDto) {
    return this.servicesService.create(account_uuid, createServiceDto);
  }

  @Get()
  findAll(@Query(new ZodValidationPipe(ServicesQuerySchema)) query: ServicesQueryType) {
    return this.servicesService.findAll(query);
  }


  @Get(':uuid')
  findOne(@Param('uuid') uuid: string) {
    return this.servicesService.findOne(uuid);
  }

  @Patch(':uuid')
  @UseGuards(JwtGuard)
  update(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string, @Body() updateServiceDto: UpdateServiceDto) {
    return this.servicesService.update(uuid, account_uuid, updateServiceDto);
  }

  @Patch(':uuid/visibility')
  @UseGuards(JwtGuard)
  toggleVisibility(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.servicesService.toggleVisibility(uuid, account_uuid);
  }

  @Delete(':uuid')
  @UseGuards(JwtGuard)
  remove(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.servicesService.remove(uuid, account_uuid);
  }
}
