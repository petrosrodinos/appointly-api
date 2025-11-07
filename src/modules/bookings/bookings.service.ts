import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../core/databases/prisma/prisma.service';
import { CreateBookingFromClientDto, CreateBookingFromProviderDto, UpdateBookingClientDto, UpdateBookingStatusDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { BookingQueryType, BookingsChartQueryType, ClientBookingsQueryType } from './dto/booking-query.dto';
import { BookingsChart, BookingStatuses, PeakData } from './interfaces/booking.interface';
import { ErrorCodes } from '../../shared/config/error-codes';
import { Prisma, PaymentType, PaymentStatus, BookingStatus, MessageChannel } from 'generated/prisma';
import { DateTime } from 'luxon';
import { AuthRoles } from '../auth/interfaces/auth.interface';
import { AccountType } from 'generated/prisma';
import { BookingEmailUtils } from '@/shared/services/email/utils/booking-email.utils';
import { bookingFeesUtils, bookingOverlapQuery, isPastBooking } from './utils/booking.utils';
import { StripePaymentsService } from '@/integrations/stripe/services/stripe-payments.service';
import { BookingEmailService } from '@/shared/services/email/services/booking-email.service';
import { BookingSmsService } from '@/shared/services/sms/services/booking-sms.service';
@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private bookingEmailService: BookingEmailService,
    private bookingSmsService: BookingSmsService,
    private stripePaymentsService: StripePaymentsService,
  ) { }

  async createFromProvider(createBookingDto: CreateBookingFromProviderDto, account_uuid: string) {
    try {
      const { service_uuid, client_uuid, date, start_time, ...bookingData } = createBookingDto;

      const service = await this.prisma.service.findUnique({
        where: { uuid: service_uuid, account_uuid: account_uuid },
        include: {
          account: {
            include: {
              logo: true,
            }
          },
        },
      });

      if (!service) {
        throw new NotFoundException('Service not found');
      }

      const { timeOverlapQuery, slotCountQuery, end_time } = bookingOverlapQuery(createBookingDto, service, date);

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

      if (!account.zip_code && createBookingDto.zip_code) {
        account.zip_code = createBookingDto.zip_code;
      }

      await this.prisma.account.update({
        where: { uuid: client_uuid },
        data: { city: account?.city, address: account?.address, area: account?.area, zip_code: account?.zip_code },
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
          status: bookingData.status || BookingStatuses.CONFIRMED,
          creator_type: AccountType.PROVIDER,
        }
      });

      try {

        const isPast = isPastBooking(booking.date, booking.start_time);

        if (service.account && !isPast) {

          const bookingData = BookingEmailUtils.buildBookingConfirmationData(
            booking,
            service,
            service.account,
            account,
          );

          if (account.email) {
            await this.bookingEmailService.sendClientBookingConfirmation(
              bookingData,
              account.email,
              `Booking Created - ${service.name}`
            );
          } else {
            if (account.phone) {
              await this.bookingSmsService.sendClientBookingConfirmation(
                bookingData,
                account.phone,
              );
            }
          }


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
      const { service_uuid, date, start_time, confirmation_message_channel } = createBookingDto;

      const service = await this.prisma.service.findUnique({
        where: { uuid: service_uuid },
        include: {
          account: true,
          service_coupons: true,
        },
      });

      if (!service || service?.visible === false) {
        throw new NotFoundException('Service not found');
      }

      const accountTimezone = service?.account?.timezone || 'UTC';
      const bookingDateTime = DateTime.fromFormat(
        `${date} ${start_time}`,
        'yyyy-MM-dd HH:mm',
        { zone: accountTimezone }
      );
      const currentDateTime = DateTime.now().setZone(accountTimezone);

      if (bookingDateTime < currentDateTime) {
        throw new BadRequestException('Cannot create booking for past date and time');
      }

      const { timeOverlapQuery, slotCountQuery, end_time } = bookingOverlapQuery(createBookingDto, service, date);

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
                account_type: AccountType.CUSTOMER,
                first_name: createBookingDto.first_name,
                last_name: createBookingDto.last_name,
                email: createBookingDto.email,
                phone: createBookingDto.phone,
                address: createBookingDto.address,
                city: createBookingDto.city,
                area: createBookingDto.area,
                zip_code: createBookingDto.zip_code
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
          status: createBookingDto.payment_type === PaymentType.ONLINE_PAYMENT ? BookingStatuses.PENDING_PAYMENT : BookingStatuses.CONFIRMED,
          address: createBookingDto.address,
          city: createBookingDto.city,
          area: createBookingDto.area,
          confirmation_message_channel: createBookingDto.confirmation_message_channel,
          location_type: createBookingDto.location_type,
          payment_type: createBookingDto.payment_type,
          client_notes: createBookingDto.client_notes,
          creator_type: AccountType.CLIENT,
        }
      });

      let session = null;

      if (createBookingDto.payment_type === PaymentType.ONLINE_PAYMENT) {

        const { platform_fee_amount, platform_stripe_fee_amount, payout_amount } = bookingFeesUtils(service.price, 'free');

        session = await this.stripePaymentsService.createCheckoutSession({
          stripe_account_id: service.account.stripe_account_id,
          price_id: service.stripe_price_id,
          booking_uuid: booking.uuid,
          client_email: clientAccount.email,
          platform_fee: platform_stripe_fee_amount,
          allow_promotion_codes: service.service_coupons.length > 0,
        });

        await this.prisma.payment.create({
          data: {
            booking_uuid: booking.uuid,
            provider_uuid: service.account_uuid,
            client_uuid: clientAccount.uuid,
            amount: service.price,
            currency: 'eur',
            platform_fee_amount: platform_fee_amount,
            payout_amount: payout_amount,
            status: PaymentStatus.PENDING,
            stripe_session_id: session.id,
            stripe_payment_intent: session.payment_intent,
            stripe_payment_url: session.url,
          },
        });
      }


      try {

        if (createBookingDto.payment_type !== PaymentType.ONLINE_PAYMENT) {

          const bookingData = BookingEmailUtils.buildBookingConfirmationData(
            booking,
            service,
            service.account,
            clientAccount,
          );

          if (confirmation_message_channel === MessageChannel.EMAIL) {

            await this.bookingEmailService.sendClientBookingConfirmation(
              bookingData,
              clientAccount.email,
              `Booking Created - ${service.name}`
            );
          } else {
            await this.bookingSmsService.sendClientBookingConfirmation(
              bookingData,
              clientAccount.phone,
            );
          }

        }

      } catch (emailError) {
        console.error('Failed to send booking confirmation email:', emailError);
      }


      try {

        if (createBookingDto.payment_type !== PaymentType.ONLINE_PAYMENT) {

          const bookingData = BookingEmailUtils.buildBookingConfirmationData(
            booking,
            service,
            service.account,
            clientAccount,
          );

          await this.bookingEmailService.sendProviderBookingCreation(
            bookingData,
            service.account.email,
            `Booking Created - ${service.name}`
          );
        }

      } catch (emailError) {
        console.error('Failed to send booking creation email:', emailError);
      }

      return {
        booking,
        session,
      };

    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        throw new BadRequestException('Could not create booking');
      }
      throw new BadRequestException(error.message);
    }
  }

  async findAll(query: BookingQueryType, account_uuid: string) {

    try {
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
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async findOne(uuid: string, account_uuid: string) {
    const booking = await this.prisma.booking.findUnique({
      where: {
        uuid,
      },
      include: {
        service: true,
        provider: true,
        payment: true,
        client: {
          include: {
            client_customers: {
              where: {
                provider_uuid: account_uuid,
              }
            },
          },
        },

      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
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
        },
        include: {
          service: true,
          provider: true,
          client: true,
        },
      });

      if (!booking) {
        throw new NotFoundException('Booking not found');
      }

      const startTime = DateTime.fromFormat(updateBookingDto.start_time, 'HH:mm');
      const endTime = startTime.plus({ minutes: booking.service.duration });
      const end_time = endTime.toFormat('HH:mm');


      if (updateBookingDto.date && updateBookingDto.start_time && (updateBookingDto.date !== booking.date || updateBookingDto.start_time !== booking.start_time)) {

        const service = booking.service;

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

        const slotCountQuery = {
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
        };

        const [overlappingBooking, existingBookingsCount] = await Promise.all([
          this.prisma.booking.findFirst(timeOverlapQuery),
          this.prisma.booking.count(slotCountQuery)
        ]);

        if (overlappingBooking) {
          throw new ConflictException(ErrorCodes.Bookings.BOOKING_ALREADY_EXISTS);
        }

        if (existingBookingsCount >= service.slots) {
          throw new ConflictException(ErrorCodes.Bookings.NO_AVAILABLE_SLOTS);
        }


      }

      try {
        const isPast = isPastBooking(updateBookingDto.date, updateBookingDto.start_time);

        if (!isPast) {
          const bookingData = BookingEmailUtils.buildBookingConfirmationData(
            booking,
            booking.service,
            booking.provider,
            booking.client,
          );

          if (booking.confirmation_message_channel === MessageChannel.EMAIL && booking.client.email) {
            await this.bookingEmailService.sendClientBookingUpdate(
              bookingData,
              booking.client.email,
              `Booking Updated - ${booking.service.name}`
            );
          }

          if (booking.confirmation_message_channel === MessageChannel.SMS && booking.client.phone) {
            await this.bookingSmsService.sendClientBookingUpdate(
              bookingData,
              booking.client.phone,
            );
          }

        }
      } catch (error) {
        console.error('Failed to send booking update email:', error);
      }

      const updatedBooking = await this.prisma.booking.update({
        where: { uuid },
        data: {
          ...updateBookingDto,
          end_time: end_time,
        }
      });

      return updatedBooking;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }


  async updateStatus(uuid: string, updateBookingStatusDto: UpdateBookingStatusDto, account_uuid: string) {
    try {

      const booking = await this.prisma.booking.findUnique({
        where: {
          uuid,
          provider_uuid: account_uuid,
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


      try {

        const isPast = isPastBooking(updatedBooking.date, updatedBooking.start_time);

        if (!isPast) {

          const bookingData = BookingEmailUtils.buildBookingConfirmationData(
            updatedBooking,
            updatedBooking.service,
            updatedBooking.provider,
            updatedBooking.client,
          );

          switch (updateBookingStatusDto.status) {
            case BookingStatuses.CONFIRMED:
              if (!updatedBooking.confirmation_message_channel || updatedBooking?.confirmation_message_channel === MessageChannel.EMAIL && updatedBooking.client.email) {
                await this.bookingEmailService.sendClientBookingConfirmation(
                  bookingData,
                  updatedBooking.client.email,
                  `Booking Confirmed - ${updatedBooking.service.name}`
                );
              }
              if (updatedBooking.confirmation_message_channel === MessageChannel.SMS && updatedBooking.client.phone) {
                await this.bookingSmsService.sendClientBookingConfirmation(
                  bookingData,
                  updatedBooking.client.phone,
                );
              }
              break;
            case BookingStatuses.CANCELLED:
              if (!updatedBooking.confirmation_message_channel || updatedBooking?.confirmation_message_channel === MessageChannel.EMAIL && updatedBooking.client.email) {
                await this.bookingEmailService.sendClientBookingCancellation(
                  bookingData,
                  updatedBooking.client.email,
                  `Booking Cancelled - ${updatedBooking.service.name}`
                );
              }
              if (updatedBooking.confirmation_message_channel === MessageChannel.SMS && updatedBooking.client.phone) {
                await this.bookingSmsService.sendClientBookingCancellation(
                  bookingData,
                  updatedBooking.client.phone,
                );
              }
              break;
            case BookingStatuses.REJECTED:
              if (!updatedBooking.confirmation_message_channel || updatedBooking?.confirmation_message_channel === MessageChannel.EMAIL && updatedBooking.client.email) {
                await this.bookingEmailService.sendClientBookingCancellation(
                  bookingData,
                  updatedBooking.client.email,
                  `Booking Rejected - ${updatedBooking.service.name}`
                );
              }
              if (updatedBooking.confirmation_message_channel === MessageChannel.SMS && updatedBooking.client.phone) {
                await this.bookingSmsService.sendClientBookingCancellation(
                  bookingData,
                  updatedBooking.client.phone,
                );
              }
              break;
            case BookingStatuses.COMPLETED:
              if (!updatedBooking.confirmation_message_channel || updatedBooking?.confirmation_message_channel === MessageChannel.EMAIL && updatedBooking.client.email) {
                await this.bookingEmailService.sendClientBookingCompletion(
                  bookingData,
                  updatedBooking.client.email,
                  `Booking Completed - ${updatedBooking.service.name}`
                );
              }
              if (updatedBooking.confirmation_message_channel === MessageChannel.SMS && updatedBooking.client.phone) {
                await this.bookingSmsService.sendClientBookingCompletion(
                  bookingData,
                  updatedBooking.client.phone,
                );
              }
              break;
          }
        }

      } catch (emailError) {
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

      const isPast = isPastBooking(booking.date, booking.start_time);


      if (updateBookingClientDto.status != BookingStatuses.CANCELLED || isPast) {
        throw new BadRequestException('Booking is not updated');
      }

      let updateData: any = {
        status: updateBookingClientDto.status,
        client_status_change_description: updateBookingClientDto.client_status_change_description,
        client_notes: updateBookingClientDto.client_notes,
      };


      const updatedBooking = await this.prisma.booking.update({
        where: { uuid },
        data: updateData,
        include: {
          service: true,
          provider: true,
          client: true,
        },
      });


      try {
        if (updatedBooking.client.email) {

          const bookingData = BookingEmailUtils.buildBookingConfirmationData(
            updatedBooking,
            updatedBooking.service,
            updatedBooking.provider,
            updatedBooking.client,
          );

          await this.bookingEmailService.sendClientBookingCancellation(
            bookingData,
            updatedBooking.client.email,
            `Booking Cancelled - ${updatedBooking.service.name}`
          );

        }
      } catch (emailError) {
        console.error('Failed to send booking cancellation email:', emailError);

      }

      try {

        const bookingData = BookingEmailUtils.buildBookingConfirmationData(
          updatedBooking,
          updatedBooking.service,
          updatedBooking.provider,
          updatedBooking.client,
        );

        await this.bookingEmailService.sendProviderBookingCancellation(
          bookingData,
          updatedBooking.provider.email,
          `Booking Cancelled - ${updatedBooking.service.name}`
        );

      } catch (emailError) {
        console.error('Failed to send booking cancellation email to provider:', emailError);

      }

      return updatedBooking;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }


  async serviceAvailability(service_uuid: string, date: string) {
    try {
      const selectedDate = DateTime.fromISO(date); // e.g. '2025-09-22'
      const dayOfWeek = selectedDate.toFormat('EEEE').toLowerCase();

      const service = await this.prisma.service.findUnique({
        where: { uuid: service_uuid },
        include: {
          openning_hours: { where: { enabled: true, day: dayOfWeek } },
          closure_periods: { where: { enabled: true } },
        },
      });

      if (!service) {
        throw new NotFoundException('Service not found');
      }

      let openingHours = service.openning_hours;
      let closurePeriods = service.closure_periods;

      if (!openingHours?.length) {
        openingHours = await this.prisma.openingHour.findMany({
          where: { account_uuid: service.account_uuid, enabled: true, day: dayOfWeek },
        });
      }

      if (!closurePeriods?.length) {
        closurePeriods = await this.prisma.closurePeriod.findMany({
          where: { account_uuid: service.account_uuid, enabled: true },
        });
      }

      // If the provider is closed for the full day due to a closure period -> no slots
      for (const closurePeriod of closurePeriods) {
        const closureStartDate = DateTime.fromISO(closurePeriod.date_from).startOf('day');
        const closureEndDate = closurePeriod.date_to
          ? DateTime.fromISO(closurePeriod.date_to).endOf('day')
          : closureStartDate.endOf('day');

        if (selectedDate.startOf('day') >= closureStartDate && selectedDate.startOf('day') <= closureEndDate) {
          return [];
        }
      }

      if (!openingHours.length) return [];

      // helpers
      const parseTimeOnDate = (timeStr: string, baseDate: DateTime) => {
        const [h, m] = timeStr.split(':').map(Number);
        return baseDate.set({ hour: h, minute: m, second: 0, millisecond: 0 });
      };

      const serviceDuration = service.duration; // minutes
      const slotStep = 30; // minutes between slots; change if needed

      // Build all possible slots (strings 'HH:mm') from all opening ranges
      const allTimeSlotsSet = new Set<string>();

      for (const range of openingHours) {
        const rangeStart = parseTimeOnDate(range.open_time, selectedDate);
        const rangeEnd = parseTimeOnDate(range.close_time, selectedDate);

        // defensive: if close_time <= open_time, skip (or handle overnight if you wish)
        if (rangeEnd <= rangeStart) continue;

        let current = rangeStart;
        while (current.plus({ minutes: serviceDuration }) <= rangeEnd) {
          allTimeSlotsSet.add(current.toFormat('HH:mm'));
          current = current.plus({ minutes: slotStep });
        }
      }

      const allTimeSlots = Array.from(allTimeSlotsSet);

      // Fetch existing bookings for the provider on that date (important: provider_uuid)
      // We intentionally fetch bookings for the provider so any provider-level booking blocks those times.
      const existingBookings = await this.prisma.booking.findMany({
        where: {
          provider_uuid: service.account_uuid,
          date,
          status: {
            in: [
              BookingStatuses.PENDING,
              BookingStatuses.CONFIRMED,
              BookingStatuses.PENDING_PAYMENT,
              BookingStatuses.PENDING_APPROVAL,
            ],
          },
        },
        select: {
          start_time: true,
          end_time: true,
          service_uuid: true,
        },
      });

      // Initialize counts per slot
      const slotBookingCounts = new Map<string, number>();
      for (const slot of allTimeSlots) slotBookingCounts.set(slot, 0);

      // For each booking, increment count for overlapping slots
      for (const booking of existingBookings) {
        // Parse booking times anchored to selected date
        const bookingStart = parseTimeOnDate(booking.start_time, selectedDate);
        const bookingEnd = parseTimeOnDate(booking.end_time, selectedDate);

        // Defensive: if bookingEnd <= bookingStart, try to compute with service.duration or skip
        const bEnd = bookingEnd > bookingStart ? bookingEnd : bookingStart.plus({ minutes: serviceDuration });

        for (const slot of allTimeSlots) {
          const slotStart = parseTimeOnDate(slot, selectedDate);
          const slotEnd = slotStart.plus({ minutes: serviceDuration });

          // overlap if slotStart < bookingEnd && slotEnd > bookingStart (half-open intervals)
          if (slotStart.toMillis() < bEnd.toMillis() && slotEnd.toMillis() > bookingStart.toMillis()) {
            slotBookingCounts.set(slot, (slotBookingCounts.get(slot) || 0) + 1);
          }
        }
      }

      const maxSlots = (service.slots && service.slots > 0) ? service.slots : 1;

      // Filter slots where the number of overlapping bookings is less than allowed maxSlots
      const availableSlots = allTimeSlots
        .filter(slot => (slotBookingCounts.get(slot) || 0) < maxSlots)
        .sort((a, b) => {
          const ta = parseTimeOnDate(a, selectedDate).toMillis();
          const tb = parseTimeOnDate(b, selectedDate).toMillis();
          return ta - tb;
        });

      return availableSlots;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async getClientBookings(query: ClientBookingsQueryType) {

    try {

      const { client_uuid, provider_uuid, with_ratings } = query;

      const bookings = await this.prisma.booking.findMany({
        where: {
          provider_uuid: provider_uuid,
          client_uuid,
          status: BookingStatus.COMPLETED,
          ...(!with_ratings ? {
            rating: {
              is: null,
            },
          } : {}),
        },
        include: {
          service: true,
          rating: with_ratings ? true : false,
          provider: {
            include: {
              logo: true,
            },
          },
        },
        orderBy: {
          created_at: 'desc',
        },
      });

      return bookings;

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async bookingsChart(account_uuid: string, query: BookingsChartQueryType): Promise<BookingsChart[]> {
    try {

      const { interval, service_uuid } = query;

      let where: any = { provider_uuid: account_uuid, status: BookingStatus.COMPLETED };

      if (service_uuid) {
        where.service_uuid = service_uuid;
      }

      const bookings = await this.prisma.booking.findMany({
        where,
        select: { created_at: true, price: true },
      });

      const truncateDate = (date: Date) => {
        const dt = DateTime.fromJSDate(date);
        switch (interval) {
          case 'day': return dt.startOf('day');
          case 'week': return dt.startOf('week');
          case 'month': return dt.startOf('month');
          case 'year': return dt.startOf('year');
          default: return dt.startOf('day');
        }
      };

      const map = new Map<string, { count: number; total_income: number }>();
      bookings.forEach(b => {
        const key = truncateDate(new Date(b.created_at)).toISODate();
        const prev = map.get(key) || { count: 0, total_income: 0 };
        map.set(key, { count: prev.count + 1, total_income: prev.total_income + b.price });
      });

      const chart = Array.from(map.entries())
        .map(([date, { count, total_income }]) => ({ date, count, total_income }))
        .sort((a, b) => DateTime.fromISO(a.date).toMillis() - DateTime.fromISO(b.date).toMillis());

      return chart;

    } catch (error) {
      console.error(error);
      throw new BadRequestException('Failed to get bookings chart');
    }
  }


  async getPeakBookings(account_uuid: string, interval: 'hours' | 'days' = 'hours'): Promise<PeakData[]> {
    const bookings = await this.prisma.booking.findMany({
      where: { provider_uuid: account_uuid, status: BookingStatus.COMPLETED },
      select: { start_time: true, date: true },
    });

    const counts: Record<string, number> = {};

    bookings.forEach(b => {
      if (interval === 'hours') {
        const hour = Number(b.start_time.split(':')[0]);
        const label = `${hour.toString().padStart(2, '0')}:00`;
        counts[label] = (counts[label] || 0) + 1;
      } else if (interval === 'days') {
        const weekday = DateTime.fromISO(b.date).toFormat('cccc');
        counts[weekday] = (counts[weekday] || 0) + 1;
      }
    });

    return Object.entries(counts)
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => {
        if (interval === 'hours') {
          return Number(a.label.split(':')[0]) - Number(b.label.split(':')[0]);
        } else {
          const order = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
          return order.indexOf(a.label) - order.indexOf(b.label);
        }
      });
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

  async deleteAllBookings() {
    await this.prisma.booking.deleteMany();
  }


}

