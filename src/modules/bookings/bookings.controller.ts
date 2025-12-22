import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Put, Res } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingFromClientDto, CreateBookingFromProviderDto, UpdateBookingClientDto, UpdateBookingStatusDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { BookingQuerySchema, BookingQueryType, BookingsChartQuerySchema, BookingsChartQueryType, ClientBookingsQuerySchema, ClientBookingsQueryType, ServiceAvailabilityQuerySchema, ServiceAvailabilityQueryType } from './dto/booking-query.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../shared/pipes/zod.validation.pipe';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { RolesGuard } from '@/shared/guards/roles.guard';
import { Roles } from '@/shared/decorators/roles.decorator';
import { AuthRoles } from '../auth/interfaces/auth.interface';
import { Response } from 'express';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) { }

  @Post('provider')
  @UseGuards(JwtGuard)
  createFromProvider(@Body() createBookingDto: CreateBookingFromProviderDto, @CurrentUser('account_uuid') account_uuid: string) {
    return this.bookingsService.createFromProvider(createBookingDto, account_uuid);
  }

  @Post('client')
  createFromClient(@Body() createBookingDto: CreateBookingFromClientDto) {
    return this.bookingsService.createFromClient(createBookingDto);
  }

  @Get()
  @UseGuards(JwtGuard)
  findAll(@Query(new ZodValidationPipe(BookingQuerySchema)) query: BookingQueryType, @CurrentUser('account_uuid') account_uuid: string) {
    return this.bookingsService.findAll(query, account_uuid);
  }

  @Get('export/excel')
  @UseGuards(JwtGuard)
  async exportToExcel(
    @Query(new ZodValidationPipe(BookingQuerySchema)) query: BookingQueryType,
    @CurrentUser('account_uuid') account_uuid: string,
    @Res() res: Response,
  ) {
    const { buffer, filename } = await this.bookingsService.exportBookingsToExcel(query, account_uuid);

    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': buffer.length.toString(),
    });

    res.send(buffer);
  }

  @Get('chart')
  @UseGuards(JwtGuard)
  getBookingsChart(@CurrentUser('account_uuid') account_uuid: string, @Query(new ZodValidationPipe(BookingsChartQuerySchema)) query: BookingsChartQueryType) {
    return this.bookingsService.bookingsChart(account_uuid, query);
  }

  @Get('peak')
  @UseGuards(JwtGuard)
  getPeakBookings(@CurrentUser('account_uuid') account_uuid: string, @Query('interval') interval: 'hours' | 'days') {
    return this.bookingsService.getPeakBookings(account_uuid, interval);
  }

  @Get('client')
  clientBookings(@Query(new ZodValidationPipe(ClientBookingsQuerySchema)) query: ClientBookingsQueryType) {
    return this.bookingsService.getClientBookings(query);
  }

  @Get('availability')
  serviceAvailability(@Query(new ZodValidationPipe(ServiceAvailabilityQuerySchema)) query: ServiceAvailabilityQueryType) {
    return this.bookingsService.serviceAvailability(query);
  }

  @Get(':uuid')
  findOne(@Param('uuid') uuid: string, @Query('account_uuid') account_uuid: string) {
    return this.bookingsService.findOne(uuid, account_uuid);
  }

  @Patch(':uuid')
  @UseGuards(JwtGuard)
  update(@Param('uuid') uuid: string, @Body() updateBookingDto: UpdateBookingDto, @CurrentUser('account_uuid') account_uuid: string) {
    return this.bookingsService.update(uuid, updateBookingDto, account_uuid);
  }

  @Patch(':uuid/status')
  @UseGuards(JwtGuard)
  updateStatus(@Param('uuid') uuid: string, @Body() updateBookingStatusDto: UpdateBookingStatusDto, @CurrentUser('account_uuid') account_uuid: string) {
    return this.bookingsService.updateStatus(uuid, updateBookingStatusDto, account_uuid);
  }

  @Put(':uuid/client')
  updateBookingClient(@Param('uuid') uuid: string, @Body() updateBookingClientDto: UpdateBookingClientDto) {
    return this.bookingsService.updateBookingClient(uuid, updateBookingClientDto);
  }


  @Delete(':uuid')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(AuthRoles.ADMIN)
  remove(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.bookingsService.remove(uuid, account_uuid);
  }

  @Delete()
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(AuthRoles.ADMIN)
  removeAll(@CurrentUser('account_uuid') account_uuid: string) {
    return this.bookingsService.deleteAllBookings(account_uuid);
  }
}
