import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../core/databases/prisma/prisma.service';
import { CreateBookingFromClientDto, CreateBookingFromProviderDto, UpdateBookingClientDto, UpdateBookingStatusDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { BookingQueryType, BookingsChartQueryType, ClientBookingsQueryType, ServiceAvailabilityQueryType } from './dto/booking-query.dto';
import { BookingsChart, BookingStatuses, PeakData } from './interfaces/booking.interface';
import { ErrorCodes } from '../../shared/config/error-codes';
import { Prisma, PaymentType, PaymentStatus, BookingStatus, MessageChannel, OpeningHour, ClosurePeriod, ProviderEmployee, EmployeeService } from 'generated/prisma';
import { DateTime } from 'luxon';
import { AuthRoles } from '../auth/interfaces/auth.interface';
import { AccountType } from 'generated/prisma';
import { bookingFeesUtils, bookingOverlapQuery, isPastBooking, updateBookingOverlapQuery, convertDurationToMinutes } from './utils/booking.utils';
import { StripePaymentsService } from '@/integrations/stripe/services/stripe-payments.service';
import { BookingNotificationsService } from '@/shared/services/notifications/services/booking-notifications.service';
import { CouponsService } from '../coupons/coupons.service';
import * as ExcelJS from 'exceljs';
@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private stripePaymentsService: StripePaymentsService,
    private bookingNotificationsService: BookingNotificationsService,
    private couponsService: CouponsService,
  ) { }

  async createFromProvider(createBookingDto: CreateBookingFromProviderDto, account_uuid: string) {
    try {
      const { service_uuid, client_uuid, date, start_time, check_availability, confirmation_message_channel, employee_uuid, ...bookingData } = createBookingDto;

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

      const account = await this.prisma.account.findUnique({
        where: { uuid: client_uuid },
      });

      if (!account) {
        throw new NotFoundException('Account not found');
      }

      const providerTimezone = service.account?.timezone || 'UTC';
      const { timeOverlapQuery, slotCountQuery, end_time } = bookingOverlapQuery(createBookingDto, service, providerTimezone);

      if (check_availability) {

        const [overlappingBooking, existingBookingsCount] = await Promise.all([
          this.prisma.booking.findFirst(timeOverlapQuery),
          slotCountQuery ? this.prisma.booking.count(slotCountQuery) : Promise.resolve(0)
        ]);

        if (overlappingBooking && existingBookingsCount >= service.slots) {
          throw new ConflictException(ErrorCodes.Bookings.BOOKING_ALREADY_EXISTS);
        }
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

      const startAtUTC = DateTime.fromFormat(`${date} ${start_time}`, 'yyyy-MM-dd HH:mm', { zone: providerTimezone }).toUTC().toJSDate();
      const endAtUTC = DateTime.fromFormat(`${date} ${end_time}`, 'yyyy-MM-dd HH:mm', { zone: providerTimezone }).toUTC().toJSDate();

      const bookingDataInput: any = {
        ...bookingData,
        date,
        start_time,
        end_time: end_time,
        start_at: startAtUTC,
        end_at: endAtUTC,
        client_timezone: providerTimezone,
        provider_timezone: providerTimezone,
        provider: {
          connect: { uuid: account_uuid }
        },
        client: {
          connect: { uuid: client_uuid }
        },
        employee: {
          connect: { uuid: employee_uuid }
        },
        price: service.price,
        duration: service.duration,
        status: bookingData.status || BookingStatuses.CONFIRMED,
        confirmation_message_channel: confirmation_message_channel || MessageChannel.EMAIL,
        creator_type: AccountType.PROVIDER,
      };

      if (service_uuid) {
        bookingDataInput.service = {
          connect: { uuid: service_uuid }
        };
      }

      const booking = await this.prisma.booking.create({
        data: bookingDataInput
      });

      setImmediate(async () => {
        try {

          const isPast = isPastBooking(booking.date, booking.start_time, booking.provider_timezone || providerTimezone);

          if (!isPast) {

            await this.bookingNotificationsService.sendClientBookingConfirmation({
              booking,
              service,
              provider: service.account,
              client: account,
            });

          }
        } catch (error) {
        }
      });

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
      const { service_uuid, date, start_time, client_timezone, employee_uuid, promotion_code_uuid } = createBookingDto;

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

      let finalPrice = service.price;
      let validatedPromotionCodeUuid: string | null = null;

      if (promotion_code_uuid && createBookingDto.payment_type !== PaymentType.ONLINE_PAYMENT) {
        const promotionCode = await this.prisma.promotionCode.findUnique({
          where: { uuid: promotion_code_uuid, account_uuid: service.account_uuid },
        });

        if (!promotionCode) {
          throw new NotFoundException('Promotion code not found');
        }

        const validationResult = await this.couponsService.validatePromotionCode({
          service_uuid,
          code: promotionCode.code,
        });

        if (!validationResult.valid) {
          throw new BadRequestException('Promotion code is not valid');
        }

        finalPrice = validationResult.final_price;
        validatedPromotionCodeUuid = promotion_code_uuid;
      }

      const accountTimezone = client_timezone || service?.account?.timezone || 'UTC';
      const bookingDateTime = DateTime.fromFormat(
        `${date} ${start_time}`,
        'yyyy-MM-dd HH:mm',
        { zone: accountTimezone }
      );
      const currentDateTime = DateTime.now().setZone(accountTimezone);

      if (bookingDateTime < currentDateTime) {
        throw new BadRequestException('Cannot create booking for past date and time');
      }

      const { timeOverlapQuery, slotCountQuery, end_time } = bookingOverlapQuery(createBookingDto, service, accountTimezone);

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
            phone_country_code: createBookingDto.phone_country_code || "",
            password: "",
            role: AuthRoles.USER,
            accounts: {
              create: {
                account_type: AccountType.CUSTOMER,
                first_name: createBookingDto.first_name,
                last_name: createBookingDto.last_name,
                email: createBookingDto.email,
                phone: createBookingDto.phone,
                phone_country_code: createBookingDto.phone_country_code || "",
                address: createBookingDto.address,
                city: createBookingDto.city,
                area: createBookingDto.area,
                zip_code: createBookingDto.zip_code,
                timezone: client_timezone,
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

      const startAtUTC = DateTime.fromFormat(`${date} ${start_time}`, 'yyyy-MM-dd HH:mm', { zone: client_timezone }).toUTC().toJSDate();
      const endAtUTC = DateTime.fromFormat(`${date} ${end_time}`, 'yyyy-MM-dd HH:mm', { zone: client_timezone }).toUTC().toJSDate();

      let bookingStatus;
      if (service.require_confirmation) {
        bookingStatus = BookingStatus.PENDING_CONFIRMATION;
      } else {
        bookingStatus = createBookingDto.payment_type === PaymentType.ONLINE_PAYMENT ? BookingStatus.PENDING_PAYMENT : BookingStatus.CONFIRMED;
      }

      const booking = await this.prisma.booking.create({
        data: {
          date,
          start_time,
          end_time: end_time,
          start_at: startAtUTC,
          end_at: endAtUTC,
          client_timezone: client_timezone,
          provider_timezone: service.account.timezone,
          service_uuid,
          employee_uuid: employee_uuid,
          provider_uuid: service.account_uuid,
          client_uuid: clientAccount.uuid,
          price: finalPrice,
          duration: service.duration,
          status: bookingStatus,
          address: createBookingDto.address,
          city: createBookingDto.city,
          area: createBookingDto.area,
          confirmation_message_channel: createBookingDto.confirmation_message_channel,
          location_type: createBookingDto.location_type,
          payment_type: createBookingDto.payment_type,
          client_notes: createBookingDto.client_notes,
          creator_type: AccountType.CLIENT,
          promotion_code_uuid: validatedPromotionCodeUuid,
        }
      });

      if (validatedPromotionCodeUuid) {
        const promotionCode = await this.prisma.promotionCode.findUnique({
          where: { uuid: validatedPromotionCodeUuid },
          include: { coupon: true },
        });

        if (promotionCode) {
          await Promise.all([
            this.prisma.promotionCode.update({
              where: { uuid: validatedPromotionCodeUuid },
              data: { times_redeemed: { increment: 1 } },
            }),
            this.prisma.coupon.update({
              where: { uuid: promotionCode.coupon_uuid },
              data: { times_redeemed: { increment: 1 } },
            }),
          ]);
        }
      }

      let session = null;

      if (createBookingDto.payment_type === PaymentType.ONLINE_PAYMENT) {

        const { platform_fee_amount, payout_amount } = bookingFeesUtils(service.price, 'free');

        session = await this.stripePaymentsService.createCheckoutSession({
          stripe_account_id: service.account.stripe_account_id,
          price_id: service.stripe_price_id,
          booking_uuid: booking.uuid,
          client_email: clientAccount.email,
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
            stripe_payment_url: session.url,
          },
        });
      }


      setImmediate(async () => {

        try {

          if (createBookingDto.payment_type !== PaymentType.ONLINE_PAYMENT) {

            await this.bookingNotificationsService.sendClientBookingConfirmation({
              booking,
              service,
              provider: service.account,
              client: clientAccount,
            });

            await this.bookingNotificationsService.sendProviderBookingConfirmation({
              booking,
              service,
              provider: service.account,
              client: clientAccount,
            });

          }

        } catch (error) {
          console.error('Failed to send booking notifications:', error);
        }
      })

      return {
        booking,
        session,
      };

    } catch (error) {
      console.error(error);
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
      } = query;

      const { where, orderBy } = await this.buildBookingsSearchQuery(query, account_uuid);

      const [bookings, total] = await Promise.all([
        this.prisma.booking.findMany({
          where,
          include: {
            service: true,
            client: true,
            provider: true,
            employee: {
              include: {
                employee: true,
              },
            },
          },
          orderBy,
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
        provider: {
          include: {
            logo: true,
          },
        },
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
        employee: {
          include: {
            employee: true,
          },
        },
        promotion_code: true,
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
          provider_uuid: account_uuid,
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

      const providerTimezone = booking.provider_timezone || booking.provider?.timezone || 'UTC';
      const updateDate = updateBookingDto.date || booking.date;
      const updateStartTime = updateBookingDto.start_time || booking.start_time;

      const bookingStartDateTime = DateTime.fromFormat(
        `${updateDate} ${updateStartTime}`,
        'yyyy-MM-dd HH:mm',
        { zone: providerTimezone }
      );

      if (!bookingStartDateTime.isValid) {
        throw new BadRequestException(`Invalid date/time: ${updateDate} ${updateStartTime} in timezone ${providerTimezone}`);
      }

      const serviceDurationInMinutes = convertDurationToMinutes(booking.service.duration, booking.service.duration_unit);
      const bookingEndDateTime = bookingStartDateTime.plus({ minutes: serviceDurationInMinutes });
      const end_time = bookingEndDateTime.setZone(providerTimezone).toFormat('HH:mm');

      const startAtUTC = bookingStartDateTime.toUTC().toJSDate();
      const endAtUTC = bookingEndDateTime.toUTC().toJSDate();

      const { check_availability, ...bookingUpdateData } = updateBookingDto;


      if (check_availability && ((updateBookingDto.date && updateBookingDto.date !== booking.date) || (updateBookingDto.start_time && updateBookingDto.start_time !== booking.start_time))) {

        const service = booking.service;

        if (service.max_booking_date) {
          const maxBookingDateInProviderTz = DateTime.fromISO(service.max_booking_date, { zone: providerTimezone }).endOf('day');
          if (bookingStartDateTime.startOf('day') > maxBookingDateInProviderTz) {
            throw new BadRequestException('Cannot update booking to a date after the service maximum booking date');
          }
        }

        const { timeOverlapQuery, slotCountQuery } = updateBookingOverlapQuery(uuid, updateBookingDto, account_uuid, booking, booking.service,);

        const timeOverlapQuery1 = {
          where: {
            uuid: { not: uuid },
            AND: [
              {
                OR: [
                  { provider_uuid: account_uuid },
                  { client_uuid: account_uuid },
                ]
              },
              {
                OR: [
                  {
                    AND: [
                      { start_at: { lte: startAtUTC } },
                      { end_at: { gt: startAtUTC } }
                    ]
                  },
                  {
                    AND: [
                      { start_at: { lt: endAtUTC } },
                      { end_at: { gte: endAtUTC } }
                    ]
                  },
                  {
                    AND: [
                      { start_at: { gte: startAtUTC } },
                      { end_at: { lte: endAtUTC } }
                    ]
                  }
                ]
              }
            ]
          },
        };

        const slotCountQuery1 = {
          where: {
            uuid: { not: uuid },
            provider_uuid: account_uuid,
            service_uuid: booking.service_uuid,
            OR: [
              {
                AND: [
                  { start_at: { lte: startAtUTC } },
                  { end_at: { gt: startAtUTC } }
                ]
              },
              {
                AND: [
                  { start_at: { lt: endAtUTC } },
                  { end_at: { gte: endAtUTC } }
                ]
              },
              {
                AND: [
                  { start_at: { gte: startAtUTC } },
                  { end_at: { lte: endAtUTC } }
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


      const updateData: any = {
        ...bookingUpdateData,
        end_time: end_time,
        start_at: startAtUTC,
        end_at: endAtUTC,
      };

      const updatedBooking = await this.prisma.booking.update({
        where: { uuid },
        data: updateData
      });

      setImmediate(async () => {
        try {
          const isPast = isPastBooking(updatedBooking.date, updatedBooking.start_time, providerTimezone);

          if (!isPast && (updateBookingDto.status !== booking.status || (updateBookingDto.date && updateBookingDto.date !== booking.date) || (updateBookingDto.start_time && updateBookingDto.start_time !== booking.start_time))) {

            await this.bookingNotificationsService.sendClientBookingUpdate({
              booking: updatedBooking,
              service: booking.service,
              provider: booking.provider,
              client: booking.client,
            });

          }
        } catch (error) {
          console.error('Failed to send booking update email:', error);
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


      setImmediate(async () => {
        try {

          const isPast = isPastBooking(updatedBooking.date, updatedBooking.start_time, updatedBooking.provider_timezone);

          if (!isPast || updateBookingStatusDto.status === BookingStatuses.COMPLETED) {

            switch (updateBookingStatusDto.status) {
              case BookingStatuses.CONFIRMED:
                await this.bookingNotificationsService.sendClientBookingConfirmation({
                  booking: updatedBooking,
                  service: updatedBooking.service,
                  provider: updatedBooking.provider,
                  client: updatedBooking.client,
                });
                break;
              case BookingStatuses.CANCELLED:
                await this.bookingNotificationsService.sendClientBookingCancellation({
                  booking: updatedBooking,
                  service: updatedBooking.service,
                  provider: updatedBooking.provider,
                  client: updatedBooking.client,
                });
                break;
              case BookingStatuses.REJECTED:
                await this.bookingNotificationsService.sendClientBookingCancellation({
                  booking: updatedBooking,
                  service: updatedBooking.service,
                  provider: updatedBooking.provider,
                  client: updatedBooking.client,
                  subject: `Booking Rejected - ${updatedBooking.service.name}`,
                });
                break;
              case BookingStatuses.COMPLETED:
                await this.bookingNotificationsService.sendClientBookingCompletion({
                  booking: updatedBooking,
                  service: updatedBooking.service,
                  provider: updatedBooking.provider,
                  client: updatedBooking.client,
                });
                break;
            }
          }

        } catch (emailError) {
          console.error('Failed to send booking status update email:', emailError);
        }
      });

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

      const isPast = isPastBooking(booking.date, booking.start_time, booking.provider_timezone || 'UTC');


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

        if (updatedBooking.status === BookingStatuses.CANCELLED) {

          await this.bookingNotificationsService.sendClientBookingCancellation({
            booking: updatedBooking,
            service: updatedBooking.service,
            provider: updatedBooking.provider,
            client: updatedBooking.client,
          });

          await this.bookingNotificationsService.sendProviderBookingCancellation({
            booking: updatedBooking,
            service: updatedBooking.service,
            provider: updatedBooking.provider,
            client: updatedBooking.client,
          });

        }

      } catch (error) {
        console.error('Failed to send booking cancellation email:', error);

      }

      return updatedBooking;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }


  async serviceAvailability(query: ServiceAvailabilityQueryType) {
    try {
      const { service_uuid, date, client_timezone: clientTimezone, employee_uuid } = query;

      const service = await this.prisma.service.findUnique({
        where: { uuid: service_uuid },
        include: {
          account: true,
          openning_hours: { where: { enabled: true, } },
          closure_periods: { where: { enabled: true } },
        },
      });

      if (!service) {
        throw new NotFoundException('Service not found');
      }

      const providerTimezone = service.account?.timezone || 'UTC';
      const clientTz = clientTimezone || providerTimezone;

      const selectedDateInProviderTz = DateTime.fromISO(date, { zone: providerTimezone });

      if (service.max_booking_date) {
        const maxBookingDateInProviderTz = DateTime.fromISO(service.max_booking_date, { zone: providerTimezone }).endOf('day');
        if (selectedDateInProviderTz.startOf('day') > maxBookingDateInProviderTz) {
          return [];
        }
      }

      const selectedDateInClientTz = DateTime.fromISO(date, { zone: clientTz });
      const dayOfWeek = selectedDateInProviderTz.toFormat('EEEE').toLowerCase();

      let openingHours: OpeningHour[];
      let closurePeriods: ClosurePeriod[];
      let employee: ProviderEmployee & { assigned_services: EmployeeService[] };

      if (employee_uuid) {
        employee = await this.prisma.providerEmployee.findUnique({
          where: { uuid: employee_uuid, provider_uuid: service.account_uuid },
          include: {
            assigned_services: {
              where: { service_uuid: service_uuid },
            },
          },
        });

        if (!employee || !employee?.assigned_services?.length) {
          throw new NotFoundException('Employee not found or not assigned to this service');
        }

        openingHours = await this.prisma.openingHour.findMany({
          where: { account_uuid: employee.employee_uuid, enabled: true, day: dayOfWeek },
        });

        closurePeriods = await this.prisma.closurePeriod.findMany({
          where: { account_uuid: employee.employee_uuid, enabled: true },
        });

      } else {
        openingHours = service.openning_hours.filter(oh => oh.day === dayOfWeek);
        closurePeriods = service.closure_periods;
      }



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

      const relevantClosurePeriods: Array<{ time_from?: string; time_to?: string }> = [];

      for (const closurePeriod of closurePeriods) {
        const closureStartDate = DateTime.fromISO(closurePeriod.date_from, { zone: providerTimezone }).startOf('day');
        const closureEndDate = closurePeriod.date_to
          ? DateTime.fromISO(closurePeriod.date_to, { zone: providerTimezone }).endOf('day')
          : closureStartDate.endOf('day');

        if (selectedDateInProviderTz.startOf('day') >= closureStartDate && selectedDateInProviderTz.startOf('day') <= closureEndDate) {
          if (!closurePeriod.time_from || !closurePeriod.time_to) {
            return [];
          }
          relevantClosurePeriods.push({
            time_from: closurePeriod.time_from,
            time_to: closurePeriod.time_to,
          });
        }
      }

      if (!openingHours.length) return [];

      const serviceDuration = convertDurationToMinutes(service.duration, service.duration_unit);

      const allTimeSlotsSet = new Set<string>();

      for (const range of openingHours) {
        const [openH, openM] = range.open_time.split(':').map(Number);
        const [closeH, closeM] = range.close_time.split(':').map(Number);

        const rangeStartInProviderTz = selectedDateInProviderTz.set({ hour: openH, minute: openM, second: 0, millisecond: 0 });
        const rangeEndInProviderTz = selectedDateInProviderTz.set({ hour: closeH, minute: closeM, second: 0, millisecond: 0 });

        if (rangeEndInProviderTz <= rangeStartInProviderTz) continue;

        let currentInProviderTz = rangeStartInProviderTz;
        while (currentInProviderTz.plus({ minutes: serviceDuration }) <= rangeEndInProviderTz) {
          const currentInClientTz = currentInProviderTz.setZone(clientTz);
          allTimeSlotsSet.add(currentInClientTz.toFormat('HH:mm'));
          currentInProviderTz = currentInProviderTz.plus({ minutes: serviceDuration });
        }
      }

      let allTimeSlots = Array.from(allTimeSlotsSet);

      if (relevantClosurePeriods.length > 0) {
        allTimeSlots = allTimeSlots.filter(slot => {
          const [slotH, slotM] = slot.split(':').map(Number);
          const slotStartInClientTz = selectedDateInClientTz.set({ hour: slotH, minute: slotM, second: 0, millisecond: 0 });
          const slotEndInClientTz = slotStartInClientTz.plus({ minutes: serviceDuration });

          for (const closurePeriod of relevantClosurePeriods) {
            if (closurePeriod.time_from && closurePeriod.time_to) {
              const [closureFromH, closureFromM] = closurePeriod.time_from.split(':').map(Number);
              const [closureToH, closureToM] = closurePeriod.time_to.split(':').map(Number);

              const closureStartInProviderTz = selectedDateInProviderTz.set({ hour: closureFromH, minute: closureFromM, second: 0, millisecond: 0 });
              const closureEndInProviderTz = selectedDateInProviderTz.set({ hour: closureToH, minute: closureToM, second: 0, millisecond: 0 });
              const closureStartInClientTz = closureStartInProviderTz.setZone(clientTz);
              const closureEndInClientTz = closureEndInProviderTz.setZone(clientTz);

              if (slotStartInClientTz.toMillis() < closureEndInClientTz.toMillis() && slotEndInClientTz.toMillis() > closureStartInClientTz.toMillis()) {
                return false;
              }
            }
          }
          return true;
        });
      }

      const dayStartInProviderTz = selectedDateInProviderTz.startOf('day');
      const dayEndInProviderTz = selectedDateInProviderTz.endOf('day');
      const dayStartUTC = dayStartInProviderTz.toUTC().toJSDate();
      const dayEndUTC = dayEndInProviderTz.toUTC().toJSDate();

      const existingBookingsWhere: any = {
        provider_uuid: service.account_uuid,
        service_uuid: service_uuid,
        status: {
          in: [
            BookingStatuses.PENDING,
            BookingStatuses.CONFIRMED,
            BookingStatuses.PENDING_PAYMENT,
            BookingStatuses.PENDING_APPROVAL,
          ],
        },
        AND: [
          {
            start_at: {
              lt: dayEndUTC,
            },
          },
          {
            end_at: {
              gt: dayStartUTC,
            },
          },
        ],
      };

      if (employee_uuid) {
        existingBookingsWhere.employee_uuid = employee_uuid;
      }

      const existingBookings = await this.prisma.booking.findMany({
        where: existingBookingsWhere,
        select: {
          start_at: true,
          end_at: true,
          service_uuid: true,
        },
      });

      const slotBookingCounts = new Map<string, number>();
      for (const slot of allTimeSlots) slotBookingCounts.set(slot, 0);

      for (const booking of existingBookings) {
        const bookingStartUTC = DateTime.fromJSDate(booking.start_at);
        const bookingEndUTC = DateTime.fromJSDate(booking.end_at);

        for (const slot of allTimeSlots) {
          const [slotH, slotM] = slot.split(':').map(Number);
          const slotStartInClientTz = selectedDateInClientTz.set({ hour: slotH, minute: slotM, second: 0, millisecond: 0 });
          const slotEndInClientTz = slotStartInClientTz.plus({ minutes: serviceDuration });

          const slotStartUTC = slotStartInClientTz.toUTC();
          const slotEndUTC = slotEndInClientTz.toUTC();

          if (slotStartUTC.toMillis() < bookingEndUTC.toMillis() && slotEndUTC.toMillis() > bookingStartUTC.toMillis()) {
            slotBookingCounts.set(slot, (slotBookingCounts.get(slot) || 0) + 1);
          }
        }
      }

      // const fixedTime = DateTime.fromObject(
      //   { year: 2025, month: 12, day: 24, hour: 14, minute: 0, second: 0 },
      //   { zone: 'utc' }
      // );

      // Settings.now = () => fixedTime.toMillis();

      const maxSlots = (service.slots && service.slots > 0) ? service.slots : 1;

      const currentTimeInProviderTz = DateTime.now().setZone(providerTimezone);
      const selectedDateStartInProviderTz = selectedDateInProviderTz.startOf('day');
      const currentDateStartInProviderTz = currentTimeInProviderTz.startOf('day');

      const availableSlots = allTimeSlots
        .filter(slot => (slotBookingCounts.get(slot) || 0) < maxSlots)
        .filter(slot => {
          if (selectedDateStartInProviderTz < currentDateStartInProviderTz) {
            return false;
          }
          if (selectedDateStartInProviderTz.equals(currentDateStartInProviderTz)) {
            const [slotH, slotM] = slot.split(':').map(Number);
            const slotTimeInClientTz = selectedDateInClientTz.set({ hour: slotH, minute: slotM, second: 0, millisecond: 0 });
            const slotTimeInProviderTz = slotTimeInClientTz.setZone(providerTimezone);
            const slotEndTimeInProviderTz = slotTimeInProviderTz.plus({ minutes: serviceDuration });
            return slotEndTimeInProviderTz > currentTimeInProviderTz;
          }
          return true;
        })
        .sort((a, b) => {
          const [aH, aM] = a.split(':').map(Number);
          const [bH, bM] = b.split(':').map(Number);
          const ta = selectedDateInClientTz.set({ hour: aH, minute: aM }).toMillis();
          const tb = selectedDateInClientTz.set({ hour: bH, minute: bM }).toMillis();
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
        select: { start_at: true, price: true, provider_timezone: true },
      });

      const map = new Map<string, { count: number; total_income: number }>();

      bookings.forEach(b => {
        const providerTimezone = b.provider_timezone || 'UTC';
        const startAtInProviderTz = DateTime.fromJSDate(b.start_at).setZone(providerTimezone);

        let truncatedDate: DateTime;
        switch (interval) {
          case 'day':
            truncatedDate = startAtInProviderTz.startOf('day');
            break;
          case 'week':
            truncatedDate = startAtInProviderTz.startOf('week');
            break;
          case 'month':
            truncatedDate = startAtInProviderTz.startOf('month');
            break;
          case 'year':
            truncatedDate = startAtInProviderTz.startOf('year');
            break;
          default:
            truncatedDate = startAtInProviderTz.startOf('day');
        }

        const key = truncatedDate.toISODate();
        if (!key) return;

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
      select: { start_at: true, provider_timezone: true },
    });

    const counts: Record<string, number> = {};

    bookings.forEach(b => {
      const providerTimezone = b.provider_timezone;
      const startAtInProviderTz = DateTime.fromJSDate(b.start_at).setZone(providerTimezone);

      if (interval === 'hours') {
        const hour = startAtInProviderTz.hour;
        const label = `${hour.toString().padStart(2, '0')}:00`;
        counts[label] = (counts[label] || 0) + 1;
      } else if (interval === 'days') {
        const weekday = startAtInProviderTz.toFormat('cccc');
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

  async deleteAllBookings(account_uuid: string) {

    try {

      await this.prisma.booking.deleteMany({
        where: { provider_uuid: account_uuid },
      });

      return { message: 'All bookings deleted successfully' };

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async exportBookingsToExcel(query: BookingQueryType, account_uuid: string): Promise<{ buffer: Buffer; filename: string }> {
    try {
      const { where, orderBy } = await this.buildBookingsSearchQuery(query, account_uuid);

      const bookings = await this.prisma.booking.findMany({
        where,
        include: {
          service: true,
          client: true,
          provider: true,
          employee: {
            include: {
              employee: true,
            },
          },
        },
        orderBy,
      });

      if (bookings.length === 0) {
        throw new BadRequestException('No bookings found');
      }

      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Bookings');

      worksheet.columns = [
        { header: 'UUID', key: 'uuid', width: 36 },
        { header: 'Date', key: 'date', width: 12 },
        { header: 'Start Time', key: 'start_time', width: 12 },
        { header: 'End Time', key: 'end_time', width: 12 },
        { header: 'Service', key: 'service_name', width: 30 },
        { header: 'Client Name', key: 'client_name', width: 25 },
        { header: 'Client Email', key: 'client_email', width: 30 },
        { header: 'Client Phone', key: 'client_phone', width: 15 },
        { header: 'Employee', key: 'employee', width: 35 },
        { header: 'Status', key: 'status', width: 15 },
        { header: 'Price', key: 'price', width: 12 },
        { header: 'Duration', key: 'duration', width: 12 },
        { header: 'Client Notes', key: 'client_notes', width: 40 },
        { header: 'Provider Notes', key: 'provider_notes', width: 40 },
        { header: 'Created At', key: 'created_at', width: 20 },
      ];

      worksheet.getRow(1).font = { bold: true };
      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' },
      };

      const provider_timezone = bookings[0].provider.timezone || 'UTC';

      bookings.forEach((booking) => {
        const clientName = booking.client
          ? `${booking.client.first_name || ''} ${booking.client.last_name || ''}`.trim()
          : '';
        const serviceName = booking.service?.name || '';
        const providerTimezone = booking.provider_timezone || 'UTC';
        const employeeName = booking.employee?.employee ? `${booking.employee.employee.first_name || ''} ${booking.employee.employee.last_name || ''}`.trim() : 'N/A';

        const startAtInProviderTz = DateTime.fromJSDate(booking.start_at).setZone(providerTimezone);
        const endAtInProviderTz = DateTime.fromJSDate(booking.end_at).setZone(providerTimezone);

        worksheet.addRow({
          uuid: booking.uuid,
          date: startAtInProviderTz.toFormat('yyyy-MM-dd'),
          start_time: startAtInProviderTz.toFormat('HH:mm'),
          end_time: endAtInProviderTz.toFormat('HH:mm'),
          service_name: serviceName,
          client_name: clientName,
          client_email: booking.client?.email || '',
          client_phone: booking.client?.phone || '',
          employee: employeeName,
          status: booking.status,
          price: booking.price,
          duration: booking.duration,
          client_notes: booking.client_notes || '',
          provider_notes: booking.provider_notes || '',
          created_at: DateTime.fromJSDate(booking.created_at).toISO(),
        });
      });

      const buffer = await workbook.xlsx.writeBuffer();
      const filename = `bookings_${DateTime.now().setZone(provider_timezone).toFormat('yyyy-MM-dd_HH-mm-ss')}.xlsx`;

      return { buffer: Buffer.from(buffer), filename };
    } catch (error) {
      throw new BadRequestException(`Failed to export bookings: ${error.message}`);
    }
  }

  private async buildBookingsSearchQuery(query: BookingQueryType, account_uuid: string) {
    const {
      status,
      service_uuid,
      client_uuid,
      employee_uuid,
      date,
      start_time,
      date_from,
      date_to,
      time_from,
      time_to,
      search,
    } = query;

    const account = await this.prisma.account.findUnique({
      where: { uuid: account_uuid },
      select: { timezone: true },
    });

    const accountTimezone = account?.timezone || 'UTC';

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

    if (employee_uuid) {
      where.employee_uuid = employee_uuid;
    }

    const dateTimeFilters: any[] = [];

    if (date) {
      const dateStart = DateTime.fromISO(date, { zone: accountTimezone }).startOf('day');
      const dateEnd = DateTime.fromISO(date, { zone: accountTimezone }).endOf('day');

      if (start_time) {
        const dateTime = DateTime.fromFormat(`${date} ${start_time}`, 'yyyy-MM-dd HH:mm', { zone: accountTimezone });
        if (dateTime.isValid) {
          const exactStartUTC = dateTime.toUTC().toJSDate();
          const exactEndUTC = dateTime.plus({ minutes: 60 }).toUTC().toJSDate();
          dateTimeFilters.push({
            AND: [
              { start_at: { gte: exactStartUTC } },
              { start_at: { lt: exactEndUTC } },
            ],
          });
        }
      } else {
        const dateStartUTC = dateStart.toUTC().toJSDate();
        const dateEndUTC = dateEnd.toUTC().toJSDate();
        dateTimeFilters.push({
          AND: [
            { start_at: { gte: dateStartUTC } },
            { start_at: { lte: dateEndUTC } },
          ],
        });
      }
    } else {
      if (date_from || date_to) {
        let rangeStart: DateTime | null = null;
        let rangeEnd: DateTime | null = null;

        if (date_from) {
          rangeStart = DateTime.fromISO(date_from, { zone: accountTimezone }).startOf('day');
        }
        if (date_to) {
          rangeEnd = DateTime.fromISO(date_to, { zone: accountTimezone }).endOf('day');
        }

        if (time_from || time_to) {
          if (date_from && time_from) {
            const fromDateTime = DateTime.fromFormat(`${date_from} ${time_from}`, 'yyyy-MM-dd HH:mm', { zone: accountTimezone });
            if (fromDateTime.isValid) {
              rangeStart = fromDateTime;
            }
          }
          if (date_to && time_to) {
            const toDateTime = DateTime.fromFormat(`${date_to} ${time_to}`, 'yyyy-MM-dd HH:mm', { zone: accountTimezone });
            if (toDateTime.isValid) {
              rangeEnd = toDateTime;
            }
          } else if (date_to && time_from) {
            const fromDateTime = DateTime.fromFormat(`${date_to} ${time_from}`, 'yyyy-MM-dd HH:mm', { zone: accountTimezone });
            if (fromDateTime.isValid) {
              rangeStart = fromDateTime;
            }
          }
        }

        const rangeFilter: any = {};
        if (rangeStart) {
          rangeFilter.start_at = { gte: rangeStart.toUTC().toJSDate() };
        }
        if (rangeEnd) {
          rangeFilter.end_at = { lte: rangeEnd.toUTC().toJSDate() };
        }
        if (Object.keys(rangeFilter).length > 0) {
          dateTimeFilters.push(rangeFilter);
        }
      } else if (time_from || time_to) {
        const today = DateTime.now().setZone(accountTimezone).startOf('day');
        let timeStart: DateTime | null = null;
        let timeEnd: DateTime | null = null;

        if (time_from) {
          const [hours, minutes] = time_from.split(':').map(Number);
          timeStart = today.set({ hour: hours, minute: minutes, second: 0, millisecond: 0 });
        }
        if (time_to) {
          const [hours, minutes] = time_to.split(':').map(Number);
          timeEnd = today.set({ hour: hours, minute: minutes, second: 0, millisecond: 0 });
        }

        const timeFilter: any = {};
        if (timeStart) {
          timeFilter.start_at = { gte: timeStart.toUTC().toJSDate() };
        }
        if (timeEnd) {
          timeFilter.start_at = timeFilter.start_at
            ? { ...timeFilter.start_at, lte: timeEnd.toUTC().toJSDate() }
            : { lte: timeEnd.toUTC().toJSDate() };
        }
        if (Object.keys(timeFilter).length > 0) {
          dateTimeFilters.push(timeFilter);
        }
      }
    }

    const userAccessCondition = {
      OR: [
        { provider_uuid: account_uuid },
        { client_uuid: account_uuid }
      ]
    };

    const andConditions: any[] = [userAccessCondition];

    if (dateTimeFilters.length > 0) {
      if (dateTimeFilters.length === 1) {
        andConditions.push(dateTimeFilters[0]);
      } else {
        andConditions.push(...dateTimeFilters);
      }
    }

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
      andConditions.push(searchCondition);
    }

    if (andConditions.length > 0) {
      where.AND = andConditions;
    }

    const orderBy = query.order_direction === 'asc' ? 'asc' : 'desc';
    let orderByField = query.order_by ? query.order_by : 'created_at';
    let orderByClause: any;

    if (orderByField === 'date_time' || orderByField === 'date' || orderByField === 'start_time') {
      orderByClause = { start_at: orderBy };
    } else {
      orderByClause = { [orderByField]: orderBy };
    }

    return { where, orderBy: orderByClause };
  }

}

