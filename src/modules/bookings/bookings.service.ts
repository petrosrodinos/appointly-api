import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../core/databases/prisma/prisma.service';
import { CreateBookingFromProviderDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { BookingQueryType } from './dto/booking-query.dto';
import { BookingStatus, BookingStatuses } from './interfaces/booking.interface';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) { }

  async createFromProvider(createBookingDto: CreateBookingFromProviderDto, account_uuid: string) {
    try {
      const { service_uuid, client_uuid, ...bookingData } = createBookingDto;

      const service = await this.prisma.service.findUnique({
        where: { uuid: service_uuid, account_uuid: account_uuid },
        include: { account: true }
      });

      if (!service) {
        throw new NotFoundException('Service not found');
      }


      const booking = await this.prisma.booking.create({
        data: {
          ...bookingData,
          service_uuid,
          provider_uuid: account_uuid,
          client_uuid,
          price: service.price,
          status: bookingData.status || BookingStatuses.PENDING,
        }
      });

      return booking;
    } catch (error) {
      console.log(error);
      throw new BadRequestException('Failed to create booking');
    }
  }

  async findAll(query: BookingQueryType, account_uuid: string) {
    const {
      page = 1,
      limit = 10,
      status,
      provider_uuid,
      client_uuid,
      service_uuid,
      date,
      time,
      date_from,
      date_to,
      time_from,
      time_to,
      search,
    } = query;

    const where: any = {
      OR: [
        { provider_uuid: account_uuid },
        { client_uuid: account_uuid },
      ],
    };

    if (status) {
      where.status = status;
    }

    if (provider_uuid) {
      where.provider_uuid = provider_uuid;
    }

    if (client_uuid) {
      where.client_uuid = client_uuid;
    }

    if (service_uuid) {
      where.service_uuid = service_uuid;
    }

    if (date) {
      where.date = date;
    }

    if (time) {
      where.time = time;
    }

    if (date_from && date_to) {
      where.date = {
        gte: date_from,
        lte: date_to,
      };
    } else if (date_from) {
      where.date = { gte: date_from };
    } else if (date_to) {
      where.date = { lte: date_to };
    }

    if (time_from && time_to) {
      where.time = { gte: time_from, lte: time_to };
    } else if (time_from) {
      where.time = { gte: time_from };
    } else if (time_to) {
      where.time = { lte: time_to };
    }

    if (search) {
      where.OR = [
        ...where.OR,
        { client_notes: { contains: search, mode: 'insensitive' } },
        { provider_notes: { contains: search, mode: 'insensitive' } },
        { service: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const orderBy = query.order_direction === 'asc' ? 'asc' : 'desc';
    const orderByField = query.order_by ? query.order_by : 'created_at';

    const [bookings, total] = await Promise.all([
      this.prisma.booking.findMany({
        where,
        include: {
          service: true,
          client: true,
          provider: true,
        },
        orderBy: { [orderByField]: orderBy },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.booking.count({ where }),
    ]);

    const total_pages = Math.ceil(total / limit);
    const has_next = page < total_pages;
    const has_prev = page > 1;

    return {
      data: bookings,
      pagination: {
        total,
        page,
        limit,
        total_pages,
        has_next,
        has_prev,
      },
    };
  }

  async findOne(uuid: string, account_uuid: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { uuid },
      include: {
        service: true,
        client: true,
        provider: true,
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    const hasAccess =
      booking.provider_uuid === account_uuid ||
      booking.client_uuid === account_uuid;

    if (!hasAccess) {
      throw new ForbiddenException('You do not have access to this booking');
    }

    return booking;
  }

  async update(uuid: string, updateBookingDto: UpdateBookingDto, account_uuid: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { uuid },
      include: { provider: true }
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.provider_uuid !== account_uuid && booking.client_uuid !== account_uuid) {
      throw new ForbiddenException('You can only update bookings for your own bookings');
    }

    const updatedBooking = await this.prisma.booking.update({
      where: { uuid },
      data: updateBookingDto,
    });

    return updatedBooking;
  }

  async remove(uuid: string, account_uuid: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { uuid, provider_uuid: account_uuid },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }


    await this.prisma.booking.delete({
      where: { uuid },
    });

    return { message: 'Booking deleted successfully' };
  }

  async updateStatus(uuid: string, status: BookingStatus, account_uuid: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { uuid },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.provider_uuid !== account_uuid && booking.client_uuid !== account_uuid) {
      throw new ForbiddenException('You can only update status for your own bookings');
    }

    const updatedBooking = await this.prisma.booking.update({
      where: { uuid },
      data: { status },
      include: {
        service: true,
        client: true,
        provider: true,
      },
    });

    return updatedBooking;
  }
}
