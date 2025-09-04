import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ServicesService } from './services.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/shared/pipes/zod.validation.pipe';
import { ServicesQuerySchema, ServicesQueryType } from './dto/services-query.schema';

@Controller('services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) { }

  @Post()
  create(@Body() createServiceDto: CreateServiceDto) {
    return this.servicesService.create(createServiceDto);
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
  update(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string, @Body() updateServiceDto: UpdateServiceDto) {
    return this.servicesService.update(uuid, account_uuid, updateServiceDto);
  }

  @Patch(':uuid/visibility')
  toggleVisibility(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.servicesService.toggleVisibility(uuid, account_uuid);
  }

  @Delete(':uuid')
  remove(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.servicesService.remove(uuid, account_uuid);
  }
}
