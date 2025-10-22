import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/shared/pipes/zod.validation.pipe';
import { CustomerQuerySchema, CustomerQueryType } from './dto/customer-query.schema';
import { CustomerSegmentQuerySchema, CustomerSegmentQueryType } from './dto/customer-segment-query.schema';

@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) { }

  @Post()
  @UseGuards(JwtGuard)
  create(@CurrentUser('account_uuid') account_uuid: string, @Body() createCustomerDto: CreateCustomerDto) {
    try {
      return this.customersService.create(account_uuid, createCustomerDto);
    } catch (error) {
      throw error;
    }
  }

  @Get()
  @UseGuards(JwtGuard)
  findAll(@CurrentUser('account_uuid') account_uuid: string, @Query(new ZodValidationPipe(CustomerQuerySchema)) query: CustomerQueryType) {
    try {
      return this.customersService.findAll(account_uuid, query);
    } catch (error) {
      throw error;
    }
  }

  @Get('search')
  @UseGuards(JwtGuard)
  searchCustomers(@CurrentUser('account_uuid') account_uuid: string, @Query(new ZodValidationPipe(CustomerQuerySchema)) query: CustomerQueryType) {
    try {
      return this.customersService.searchCustomers(account_uuid, query);
    } catch (error) {
      throw error;
    }
  }

  @Get('analytics')
  @UseGuards(JwtGuard)
  getAnalytics(@CurrentUser('account_uuid') account_uuid: string) {
    return this.customersService.getAnalytics(account_uuid);
  }

  @Get('all')
  @UseGuards(JwtGuard)
  getAllCustomers() {
    return this.customersService.getAllCustomers();
  }

  @Get(':uuid')
  @UseGuards(JwtGuard)
  findOne(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    try {
      return this.customersService.findOne(uuid, account_uuid);
    } catch (error) {
      throw error;
    }
  }


  @Patch(':uuid')
  @UseGuards(JwtGuard)
  update(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string, @Body() updateCustomerDto: UpdateCustomerDto) {
    try {
      return this.customersService.update(uuid, account_uuid, updateCustomerDto);
    } catch (error) {
      throw error;
    }
  }

  @Delete(':uuid')
  @UseGuards(JwtGuard)
  remove(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    try {
      return this.customersService.remove(uuid, account_uuid);
    } catch (error) {
      throw error;
    }
  }


  @Get('segment')
  @UseGuards(JwtGuard)
  getCustomersBySegment(@CurrentUser('account_uuid') account_uuid: string, @Query(new ZodValidationPipe(CustomerSegmentQuerySchema)) query: CustomerSegmentQueryType) {
    try {
      return this.customersService.getCustomersBySegment(account_uuid, query);
    } catch (error) {
      throw error;
    }
  }


}

