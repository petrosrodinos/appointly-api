import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { BookingQuerySchema, BookingQueryType } from './dto/booking-query.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../shared/pipes/zod.validation.pipe';
import { JwtGuard } from '@/shared/guards/jwt.guard';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) { }

  @Post()
  @UseGuards(JwtGuard)
  create(@Body() createBookingDto: CreateBookingDto, @CurrentUser('account_uuid') account_uuid: string) {
    return this.bookingsService.create(createBookingDto, account_uuid);
  }

  @Get()
  @UseGuards(JwtGuard)
  findAll(@Query(new ZodValidationPipe(BookingQuerySchema)) query: BookingQueryType, @CurrentUser('account_uuid') account_uuid: string) {
    return this.bookingsService.findAll(query, account_uuid);
  }

  @Get(':uuid')
  @UseGuards(JwtGuard)
  findOne(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.bookingsService.findOne(uuid, account_uuid);
  }

  @Patch(':uuid')
  @UseGuards(JwtGuard)
  update(@Param('uuid') uuid: string, @Body() updateBookingDto: UpdateBookingDto, @CurrentUser('account_uuid') account_uuid: string) {
    return this.bookingsService.update(uuid, updateBookingDto, account_uuid);
  }


  @Delete(':uuid')
  @UseGuards(JwtGuard)
  remove(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.bookingsService.remove(uuid, account_uuid);
  }
}
