import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, UseInterceptors, UploadedFile } from '@nestjs/common';
import { ProviderEmployeesService } from './provider-employees.service';
import { CreateProviderEmployeeDto } from './dto/create-provider-employee.dto';
import { UpdateProviderEmployeeDto } from './dto/update-provider-employee.dto';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/shared/pipes/zod.validation.pipe';
import { ProviderEmployeeQuerySchema, ProviderEmployeeQueryType } from './dto/provider-employee-query.schema';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';

@Controller('provider-employees')
export class ProviderEmployeesController {
  constructor(private readonly providerEmployeesService: ProviderEmployeesService) { }

  @Post()
  @UseGuards(JwtGuard)
  create(@CurrentUser('account_uuid') account_uuid: string, @Body() createProviderEmployeeDto: CreateProviderEmployeeDto) {
    try {
      return this.providerEmployeesService.create(account_uuid, createProviderEmployeeDto);
    } catch (error) {
      throw error;
    }
  }

  @Get()
  @UseGuards(JwtGuard)
  findAll(@CurrentUser('account_uuid') account_uuid: string, @Query(new ZodValidationPipe(ProviderEmployeeQuerySchema)) query: ProviderEmployeeQueryType) {
    try {
      return this.providerEmployeesService.findAll(account_uuid, query);
    } catch (error) {
      throw error;
    }
  }

  @Get(':uuid')
  @UseGuards(JwtGuard)
  findOne(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    try {
      return this.providerEmployeesService.findOne(uuid, account_uuid);
    } catch (error) {
      throw error;
    }
  }

  @Patch(':employee_uuid/logo')
  @UseGuards(JwtGuard)
  @UseInterceptors(FileInterceptor('logo', {
    storage: memoryStorage(),
  }))
  addEmployeeLogo(
    @Param('employee_uuid') employee_uuid: string,
    @CurrentUser('account_uuid') account_uuid: string,
    @UploadedFile() file: Express.Multer.File
  ) {
    try {
      return this.providerEmployeesService.addEmployeeLogo(employee_uuid, account_uuid, file);
    } catch (error) {
      throw error;
    }
  }

  @Patch(':uuid')
  @UseGuards(JwtGuard)
  update(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string, @Body() updateProviderEmployeeDto: UpdateProviderEmployeeDto) {
    try {
      return this.providerEmployeesService.update(uuid, account_uuid, updateProviderEmployeeDto);
    } catch (error) {
      throw error;
    }
  }

  @Delete(':employee_uuid/logo')
  @UseGuards(JwtGuard)
  removeEmployeeLogo(
    @Param('employee_uuid') employee_uuid: string,
    @CurrentUser('account_uuid') account_uuid: string
  ) {
    try {
      return this.providerEmployeesService.removeEmployeeLogo(employee_uuid, account_uuid);
    } catch (error) {
      throw error;
    }
  }

  @Delete(':uuid')
  @UseGuards(JwtGuard)
  remove(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    try {
      return this.providerEmployeesService.remove(uuid, account_uuid);
    } catch (error) {
      throw error;
    }
  }

  @Post(':uuid/services')
  @UseGuards(JwtGuard)
  assignEmployeeServices(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string, @Body() body: { service_uuids: string[] }) {
    try {
      return this.providerEmployeesService.assignEmployeeServices(account_uuid, uuid, body.service_uuids);
    } catch (error) {
      throw error;
    }
  }
}
