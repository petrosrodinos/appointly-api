import { Injectable, NotFoundException, ForbiddenException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../core/databases/prisma/prisma.service';
import { CreateBookingFromClientDto, CreateBookingFromProviderDto, UpdateBookingClientDto, UpdateBookingStatusDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { BookingQueryType } from './dto/booking-query.dto';
import { BookingStatuses } from './interfaces/booking.interface';
import { ErrorCodes } from '../../shared/constants/error-codes';
import { Prisma } from 'generated/prisma';
import { DateTime } from 'luxon';
import { AuthRoles } from '../auth/interfaces/auth.interface';
import { AccountTypes } from '../account/interfaces/account.interface';
import { MailIntegrationService } from '@/integrations/notfications/mail/mail.service';
import { BookingEmailService } from '@/integrations/notfications/mail/services/booking-email.service';
import { BookingEmailUtils } from '@/integrations/notfications/mail/utils/booking-email.utils';
import { ConfigService } from '@nestjs/config';
@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private mailService: MailIntegrationService,
    private bookingEmailService: BookingEmailService,
    private configService: ConfigService,
  ) { }

  async createFromProvider(createBookingDto: CreateBookingFromProviderDto, account_uuid: string) {
    try {
      const { service_uuid, client_uuid, date, start_time, ...bookingData } = createBookingDto;

      const isPastDate = DateTime.fromFormat(date, 'yyyy-MM-dd').diff(DateTime.now(), 'days').days < 0;

      if (isPastDate) {
        throw new BadRequestException('Cannot create booking for past date');
      }

      const service = await this.prisma.service.findUnique({
        where: { uuid: service_uuid, account_uuid: account_uuid },
        include: {
          account: true,
        },
      });

      if (!service) {
        throw new NotFoundException('Service not found');
      }

      const startTime = DateTime.fromFormat(createBookingDto.start_time, 'HH:mm');
      const endTime = startTime.plus({ minutes: service.duration });
      const end_time = endTime.toFormat('HH:mm');

      const timeOverlapQuery = {
        where: {
          provider_uuid: account_uuid,
          date,
          OR: [
            {
              AND: [
                { start_time: { lte: createBookingDto.start_time } },
                { end_time: { gt: createBookingDto.start_time } }
              ]
            },
            {
              AND: [
                { start_time: { lt: end_time } },
                { end_time: { gte: end_time } }
              ]
            },
            {
              AND: [
                { start_time: { gte: createBookingDto.start_time } },
                { end_time: { lte: end_time } }
              ]
            }
          ]
        },
      };

      const slotCountQuery = service.slots && service.slots > 0 ? {
        where: {
          provider_uuid: account_uuid,
          date,
          service_uuid,
          OR: [
            {
              AND: [
                { start_time: { lte: createBookingDto.start_time } },
                { end_time: { gt: createBookingDto.start_time } }
              ]
            },
            {
              AND: [
                { start_time: { lt: end_time } },
                { end_time: { gte: end_time } }
              ]
            },
            {
              AND: [
                { start_time: { gte: createBookingDto.start_time } },
                { end_time: { lte: end_time } }
              ]
            }
          ]
        },
      } : null;

      const [overlappingBooking, existingBookingsCount] = await Promise.all([
        this.prisma.booking.findFirst(timeOverlapQuery),
        slotCountQuery ? this.prisma.booking.count(slotCountQuery) : Promise.resolve(0)
      ]);

      if (overlappingBooking && existingBookingsCount >= service.slots) {
        throw new ConflictException(ErrorCodes.Bookings.BOOKING_ALREADY_EXISTS);
      }

      const account = await this.prisma.account.findUnique({
        where: { uuid: client_uuid },
      });

      if (!account) {
        throw new NotFoundException('Account not found');
      }

      if (!account.city && createBookingDto.city) {
        account.city = createBookingDto.city;
      }

      if (!account.address && createBookingDto.address) {
        account.address = createBookingDto.address;
      }

      if (!account.area && createBookingDto.area) {
        account.area = createBookingDto.area;
      }

      await this.prisma.account.update({
        where: { uuid: client_uuid },
        data: { city: account?.city, address: account?.address, area: account?.area },
      });

      await this.prisma.customer.upsert({
        where: {
          unique_customer: {
            provider_uuid: account_uuid,
            client_uuid
          }
        },
        create: {
          provider_uuid: account_uuid,
          client_uuid
        },
        update: {}
      });


      const booking = await this.prisma.booking.create({
        data: {
          ...bookingData,
          date,
          start_time,
          end_time: end_time,
          service_uuid,
          provider_uuid: account_uuid,
          client_uuid,
          price: service.price,
          duration: service.duration,
          status: bookingData.status || BookingStatuses.PENDING,
          creator_type: AccountTypes.PROVIDER,
        }
      });


      try {


        if (service.account && account.email) {
          const baseUrl = this.configService.get('APP_URL');
          const urls = BookingEmailUtils.generateUrls(baseUrl, booking.uuid);

          const bookingData = BookingEmailUtils.buildBookingConfirmationData(
            booking,
            service,
            service.account,
            account,
            urls.booking_url
          );

          await this.bookingEmailService.sendBookingConfirmation(
            bookingData,
            account.email,
            `Booking Confirmed - ${service.name}`
          );
        }
      } catch (emailError) {
      }

      return booking;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        throw new BadRequestException('Could not create booking');
      }
      throw new BadRequestException(error.message);
    }
  }


  async createFromClient(createBookingDto: CreateBookingFromClientDto) {
    try {
      const { service_uuid, date, start_time } = createBookingDto;

      const isPastDate = DateTime.fromFormat(date, 'yyyy-MM-dd').diff(DateTime.now(), 'days').days < 0;

      if (isPastDate) {
        throw new BadRequestException('Cannot create booking for past date');
      }

      const service = await this.prisma.service.findUnique({
        where: { uuid: service_uuid },
      });

      if (!service) {
        throw new NotFoundException('Service not found');
      }

      const startTime = DateTime.fromFormat(createBookingDto.start_time, 'HH:mm');
      const endTime = startTime.plus({ minutes: service.duration });
      const end_time = endTime.toFormat('HH:mm');

      const timeOverlapQuery = {
        where: {
          provider_uuid: service.account_uuid,
          date,
          OR: [
            {
              AND: [
                { start_time: { lte: createBookingDto.start_time } },
                { end_time: { gt: createBookingDto.start_time } }
              ]
            },
            {
              AND: [
                { start_time: { lt: end_time } },
                { end_time: { gte: end_time } }
              ]
            },
            {
              AND: [
                { start_time: { gte: createBookingDto.start_time } },
                { end_time: { lte: end_time } }
              ]
            }
          ]
        },
      };

      const slotCountQuery = service.slots && service.slots > 0 ? {
        where: {
          provider_uuid: service.account_uuid,
          date,
          service_uuid,
          OR: [
            {
              AND: [
                { start_time: { lte: createBookingDto.start_time } },
                { end_time: { gt: createBookingDto.start_time } }
              ]
            },
            {
              AND: [
                { start_time: { lt: end_time } },
                { end_time: { gte: end_time } }
              ]
            },
            {
              AND: [
                { start_time: { gte: createBookingDto.start_time } },
                { end_time: { lte: end_time } }
              ]
            }
          ]
        },
      } : null;

      const [overlappingBooking, existingBookingsCount] = await Promise.all([
        this.prisma.booking.findFirst(timeOverlapQuery),
        slotCountQuery ? this.prisma.booking.count(slotCountQuery) : Promise.resolve(0)
      ]);

      if (overlappingBooking && existingBookingsCount >= service.slots) {
        throw new ConflictException(ErrorCodes.Bookings.BOOKING_ALREADY_EXISTS);
      }

      let client = await this.prisma.user.findFirst({
        where: {
          OR: [
            { email: createBookingDto.email },
            { phone: createBookingDto.phone },
          ]
        },
        include: {
          accounts: true
        }
      });

      if (!client) {
        client = await this.prisma.user.create({
          data: {
            email: createBookingDto.email,
            phone: createBookingDto.phone,
            password: "",
            role: AuthRoles.USER,
            accounts: {
              create: {
                account_type: AccountTypes.CLIENT,
                first_name: createBookingDto.first_name,
                last_name: createBookingDto.last_name,
                email: createBookingDto.email,
                phone: createBookingDto.phone,
              }
            }
          },
          include: {
            accounts: true
          }
        });
      }

      const clientAccount = client.accounts[0];


      await this.prisma.customer.upsert({
        where: {
          unique_customer: {
            provider_uuid: service.account_uuid,
            client_uuid: clientAccount.uuid
          }
        },
        create: {
          provider_uuid: service.account_uuid,
          client_uuid: clientAccount.uuid
        },
        update: {}
      });


      const booking = await this.prisma.booking.create({
        data: {
          date,
          start_time,
          end_time: end_time,
          service_uuid,
          provider_uuid: service.account_uuid,
          client_uuid: clientAccount.uuid,
          price: service.price,
          duration: service.duration,
          status: BookingStatuses.PENDING,
          address: createBookingDto.address,
          city: createBookingDto.city,
          area: createBookingDto.area,
          location_type: createBookingDto.location_type,
          payment_type: createBookingDto.payment_type,
          client_notes: createBookingDto.client_notes,
          creator_type: AccountTypes.CLIENT,
        }
      });

      // Send booking confirmation email
      try {
        const provider = await this.prisma.account.findUnique({
          where: { uuid: service.account_uuid },
        });

        if (provider && clientAccount.email) {
          const baseUrl = this.configService.get('APP_URL');
          const urls = BookingEmailUtils.generateUrls(baseUrl, booking.uuid);

          const bookingData = BookingEmailUtils.buildBookingConfirmationData(
            booking,
            service,
            provider,
            clientAccount,
            urls.booking_url
          );

          await this.bookingEmailService.sendBookingConfirmation(
            bookingData,
            clientAccount.email,
            `Booking Confirmed - ${service.name}`
          );
        }
      } catch (emailError) {
        // Log email error but don't fail the booking creation
        console.error('Failed to send booking confirmation email:', emailError);
      }

      return booking;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        throw new BadRequestException('Could not create booking');
      }
      throw new BadRequestException(error.message);
    }
  }

  async findAll(query: BookingQueryType, account_uuid: string) {
    const {
      page = 1,
      limit = 10,
      status,
      service_uuid,
      client_uuid,
      date,
      start_time,
      date_from,
      date_to,
      time_from,
      time_to,
      search,
    } = query;

    const where: any = {};

    if (status) {
      where.status = status;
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

    if (start_time) {
      where.start_time = start_time;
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

    const userAccessCondition = {
      OR: [
        { provider_uuid: account_uuid },
        { client_uuid: account_uuid }
      ]
    };

    if (search) {
      const searchCondition = {
        OR: [
          { client_notes: { contains: search, mode: 'insensitive' } },
          { provider_notes: { contains: search, mode: 'insensitive' } },
          { client: { first_name: { contains: search, mode: 'insensitive' } } },
          { client: { last_name: { contains: search, mode: 'insensitive' } } },
          { client: { email: { contains: search, mode: 'insensitive' } } },
          { client: { phone: { contains: search, mode: 'insensitive' } } },
          { uuid: { contains: search, mode: 'insensitive' } },
        ]
      };

      where.AND = [
        userAccessCondition,
        searchCondition
      ];
    } else {
      where.AND = [userAccessCondition];
    }

    const orderBy = query.order_direction === 'asc' ? 'asc' : 'desc';
    let orderByField = query.order_by ? query.order_by : 'created_at';
    let orderByClause: any;

    if (orderByField === 'date_time') {
      orderByClause = [
        { date: orderBy },
        { start_time: orderBy }
      ];
    } else {
      orderByClause = { [orderByField]: orderBy };
    }

    const [bookings, total] = await Promise.all([
      this.prisma.booking.findMany({
        where,
        include: {
          service: true,
          client: true,
          provider: true,
        },
        orderBy: orderByClause,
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

    try {
      const booking = await this.prisma.booking.findUnique({
        where: {
          uuid,
          OR: [
            { provider_uuid: account_uuid },
            { client_uuid: account_uuid },
          ],
        }
      });

      if (!booking) {
        throw new NotFoundException('Booking not found');
      }

      if (updateBookingDto.date && updateBookingDto.start_time) {
        const service = await this.prisma.service.findUnique({
          where: { uuid: booking.service_uuid },
        });

        if (service) {
          const startTime = DateTime.fromFormat(updateBookingDto.start_time, 'HH:mm');
          const endTime = startTime.plus({ minutes: service.duration });
          const end_time = endTime.toFormat('HH:mm');

          const timeOverlapQuery = {
            where: {
              uuid: { not: uuid },
              AND: [
                {
                  OR: [
                    { provider_uuid: account_uuid },
                    { client_uuid: account_uuid },
                  ]
                },
                { date: updateBookingDto.date },
                {
                  OR: [
                    {
                      AND: [
                        { start_time: { lte: updateBookingDto.start_time } },
                        { end_time: { gt: updateBookingDto.start_time } }
                      ]
                    },
                    {
                      AND: [
                        { start_time: { lt: end_time } },
                        { end_time: { gte: end_time } }
                      ]
                    },
                    {
                      AND: [
                        { start_time: { gte: updateBookingDto.start_time } },
                        { end_time: { lte: end_time } }
                      ]
                    }
                  ]
                }
              ]
            },
          };

          const slotCountQuery = service.slots && service.slots > 0 ? {
            where: {
              uuid: { not: uuid },
              provider_uuid: account_uuid,
              date: updateBookingDto.date,
              service_uuid: booking.service_uuid,
              OR: [
                {
                  AND: [
                    { start_time: { lte: updateBookingDto.start_time } },
                    { end_time: { gt: updateBookingDto.start_time } }
                  ]
                },
                {
                  AND: [
                    { start_time: { lt: end_time } },
                    { end_time: { gte: end_time } }
                  ]
                },
                {
                  AND: [
                    { start_time: { gte: updateBookingDto.start_time } },
                    { end_time: { lte: end_time } }
                  ]
                }
              ]
            },
          } : null;

          const [overlappingBooking, existingBookingsCount] = await Promise.all([
            this.prisma.booking.findFirst(timeOverlapQuery),
            slotCountQuery ? this.prisma.booking.count(slotCountQuery) : Promise.resolve(0)
          ]);

          if (overlappingBooking) {
            throw new ConflictException(ErrorCodes.Bookings.BOOKING_ALREADY_EXISTS);
          }

          if (service.slots && service.slots > 0 && existingBookingsCount >= service.slots) {
            throw new ConflictException(ErrorCodes.Bookings.NO_AVAILABLE_SLOTS);
          }
        }
      }

      const updatedBooking = await this.prisma.booking.update({
        where: { uuid },
        data: updateBookingDto,
      });

      return updatedBooking;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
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

  async updateStatus(uuid: string, updateBookingStatusDto: UpdateBookingStatusDto, account_uuid: string) {
    try {
      const booking = await this.prisma.booking.findUnique({
        where: {
          uuid,
          OR: [
            { provider_uuid: account_uuid },
            { client_uuid: account_uuid },
          ],
        },
        include: {
          service: true,
          provider: true,
          client: true,
        }
      });

      if (!booking) {
        throw new NotFoundException('Booking not found');
      }

      let updateData: any = { status: updateBookingStatusDto.status, provider_status_change_description: updateBookingStatusDto.provider_status_change_description };

      const updatedBooking = await this.prisma.booking.update({
        where: { uuid },
        data: updateData,
        include: {
          service: true,
          provider: true,
          client: true,
        }
      });

      // Send appropriate email based on status change
      try {
        if (booking.client.email) {
          const baseUrl = this.configService.get('APP_URL');
          const urls = BookingEmailUtils.generateUrls(baseUrl, booking.uuid);

          const bookingData = BookingEmailUtils.buildBookingConfirmationData(
            updatedBooking,
            updatedBooking.service,
            updatedBooking.provider,
            updatedBooking.client,
            urls.booking_url
          );

          switch (updateBookingStatusDto.status) {
            case BookingStatuses.CONFIRMED:
              await this.bookingEmailService.sendBookingConfirmation(
                bookingData,
                booking.client.email,
                `Booking Confirmed - ${booking.service.name}`
              );
              break;
            case BookingStatuses.CANCELLED:
              await this.bookingEmailService.sendBookingCancellation(
                bookingData,
                booking.client.email,
                `Booking Cancelled - ${booking.service.name}`
              );
              break;
            case BookingStatuses.REJECTED:
              await this.bookingEmailService.sendBookingCancellation(
                bookingData,
                booking.client.email,
                `Booking Rejected - ${booking.service.name}`
              );
              break;
            default:
              await this.bookingEmailService.sendBookingUpdate(
                bookingData,
                booking.client.email,
                `Booking Updated - ${booking.service.name}`
              );
              break;
          }
        }
      } catch (emailError) {
        // Log email error but don't fail the status update
        console.error('Failed to send booking status update email:', emailError);
      }

      return updatedBooking;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }


  async updateBookingClient(uuid: string, updateBookingClientDto: UpdateBookingClientDto) {

    try {
      const booking = await this.prisma.booking.findUnique({
        where: {
          uuid,
        },
      });

      if (!booking) {
        throw new NotFoundException('Booking not found');
      }

      if (updateBookingClientDto.status != booking.status && updateBookingClientDto.status != BookingStatuses.CANCELLED) {
        throw new BadRequestException('Booking is not cancelled');
      }

      let updateData: any = {
        status: updateBookingClientDto.status,
        client_status_change_description: updateBookingClientDto.client_status_change_description,
        client_notes: updateBookingClientDto.client_notes,
      };


      const updatedBooking = await this.prisma.booking.update({
        where: { uuid },
        data: updateData,
      });

      return updatedBooking;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }


  async serviceAvailability(service_uuid: string, date: string) {
    try {
      const service = await this.prisma.service.findUnique({
        where: { uuid: service_uuid },
        include: {
          openning_hours: true,
        },
      });

      if (!service) {
        throw new NotFoundException('Service not found');
      }

      let openingHours = service.openning_hours;

      if (!openingHours?.length) {
        openingHours = await this.prisma.openingHour.findMany({
          where: { account_uuid: service.account_uuid },
        });
      }

      const dayOfWeek = DateTime.fromISO(date).toFormat('EEEE').toLowerCase();

      const openingHoursList = openingHours.filter(
        oh => oh.day.toLowerCase() === dayOfWeek && oh.enabled
      );


      if (openingHoursList.length === 0) {
        return [];
      }

      const serviceDuration = service.duration;
      const allTimeSlots: string[] = [];

      openingHoursList.forEach(openingHours => {
        const startTime = DateTime.fromFormat(openingHours.open_time, 'HH:mm');
        const endTime = DateTime.fromFormat(openingHours.close_time, 'HH:mm');
        let currentTime = startTime;

        while (currentTime < endTime) {
          const nextTime = currentTime.plus({ minutes: serviceDuration });
          if (nextTime <= endTime) {
            allTimeSlots.push(currentTime.toFormat('HH:mm'));
          }
          currentTime = currentTime.plus({ minutes: 30 });
        }
      });

      const existingBookings = await this.prisma.booking.findMany({
        where: {
          provider_uuid: service.account_uuid,
          // service_uuid,
          date,
          status: {
            in: [BookingStatuses.PENDING, BookingStatuses.CONFIRMED, BookingStatuses.PENDING_PAYMENT, BookingStatuses.PENDING_APPROVAL]
          }
        },
        select: {
          start_time: true,
          end_time: true,
        }
      });

      const slotBookingCounts = new Map<string, number>();

      allTimeSlots.forEach(slot => {
        slotBookingCounts.set(slot, 0);
      });

      existingBookings.forEach(booking => {
        const bookingStart = DateTime.fromFormat(booking.start_time, 'HH:mm');
        const bookingEnd = DateTime.fromFormat(booking.end_time, 'HH:mm');

        allTimeSlots.forEach(slot => {
          const slotTime = DateTime.fromFormat(slot, 'HH:mm');
          const slotEnd = slotTime.plus({ minutes: serviceDuration });

          if (
            (slotTime >= bookingStart && slotTime < bookingEnd) ||
            (slotEnd > bookingStart && slotEnd <= bookingEnd) ||
            (slotTime <= bookingStart && slotEnd >= bookingEnd)
          ) {
            const currentCount = slotBookingCounts.get(slot) || 0;
            slotBookingCounts.set(slot, currentCount + 1);
          }
        });
      });

      const maxSlots = service.slots || 1;
      const availableSlots = allTimeSlots
        .filter(slot => (slotBookingCounts.get(slot) || 0) < maxSlots)
        .sort((a, b) => {
          const timeA = DateTime.fromFormat(a, 'HH:mm');
          const timeB = DateTime.fromFormat(b, 'HH:mm');
          return timeA.diff(timeB).milliseconds;
        });

      return availableSlots;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }


  async deleteAllBookings() {
    await this.prisma.booking.deleteMany();
  }


}

