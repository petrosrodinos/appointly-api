import { PartialType } from '@nestjs/swagger';
import { CreateBookingFromProviderDto } from './create-booking.dto';

export class UpdateBookingDto extends PartialType(CreateBookingFromProviderDto) { }
