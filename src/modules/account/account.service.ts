import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { AccountQueryType } from './dto/account-query.schema';
import { AuthResponse } from '../auth/entities/auth-response.entity';
import { CreateJwtService } from '@/shared/utils/jwt/jwt.service';
import { DocumentsService } from '../documents/documents.service';
import { groupBy } from 'lodash';
import { Account, AnalyticsEventType, BookingStatus, DocumentType, OpeningHour } from 'generated/prisma';
import { ProviderdAnalytics, SeoResponse } from './interfaces/account.interface';
import { DateTime } from 'luxon';
import { getBusinessType } from '@/shared/config/account/account-categories';

@Injectable()
export class AccountService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly documentsService: DocumentsService,
    private readonly jwtService: CreateJwtService) { }

  async create(user_uuid: string, createAccountDto: CreateAccountDto): Promise<AuthResponse> {
    try {

      const existingAccount = await this.prisma.account.findFirst({
        where: {
          user_uuid: user_uuid,
          account_type: createAccountDto.account_type
        }
      });

      if (existingAccount) {
        throw new ConflictException('Account of this type already exists for this user');
      }

      await this.prisma.account.create({
        data: {
          ...createAccountDto,
          user_uuid,
        },
      });

      const userWithAccounts = await this.prisma.user.findUnique({
        where: { uuid: user_uuid },
        include: { accounts: true },
      });

      const token = await this.jwtService.signToken({
        uuid: userWithAccounts.uuid,
        role: userWithAccounts.role,
        account_uuid: userWithAccounts.accounts[0].uuid,
      });

      const expires_in = this.jwtService.getExpirationTime(token);

      delete userWithAccounts.password;

      return { user: userWithAccounts, access_token: token, expires_in: expires_in };

    } catch (error) {
      if (error.code === 'P2002' && error.meta?.target?.includes('slug')) {
        throw new ConflictException('This slug is already taken. Please choose a different one');
      }
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new BadRequestException('Failed to create account');
    }
  }


  async findAll(query: AccountQueryType) {
    try {
      let where: any = {};

      // Filter out undefined values and build where clause
      Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          where[key] = value;
        }
      });

      if (query.phone_or_email && query.phone_or_email.trim() !== '') {
        where.OR = [
          { phone: { contains: query.phone_or_email, mode: 'insensitive' } },
          { email: { contains: query.phone_or_email, mode: 'insensitive' } },
        ];
        delete where.phone_or_email;
      }

      const accounts = await this.prisma.account.findMany({
        where: where,
        orderBy: { created_at: 'desc' }
      });

      return accounts;
    } catch (error) {
      throw new BadRequestException('Failed to fetch accounts');
    }
  }


  async findOne(uuid: string) {
    try {
      const account = await this.prisma.account.findFirst({
        where: { uuid },
        include: {
          logo: true,
          banner: true,
          images: {
            where: {
              type: DocumentType.ACCOUNT_IMAGE
            }
          }
        },
      });

      if (!account) {
        throw new NotFoundException('Account not found');
      }

      return account;
    } catch (error) {
      console.log("error", error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to fetch account');
    }
  }


  async findProvider(uuid_or_slug: string) {
    try {

      const account = await this.prisma.account.findFirst({
        where: { OR: [{ uuid: uuid_or_slug }, { slug: uuid_or_slug }] },
        include: {
          services: {
            where: {
              visible: true,
            },
            include: {
              images: true,
            }
          },
          oppening_hours: {
            orderBy: [
              { day: 'asc' },
              { open_time: 'asc' },
            ],
          },
          closure_periods: true,
          logo: true,
          banner: true,
          images: {
            where: {
              type: DocumentType.ACCOUNT_IMAGE
            }
          },
        },
      });

      if (!account) {
        throw new NotFoundException('Account not found');
      }

      if (account.oppening_hours?.length) {
        (account as any).oppening_hours = groupBy(account.oppening_hours, 'day');
      }

      const seo = await this.generateSeo(account);

      (account as any).seo = seo;

      return account;
    } catch (error) {
      console.log("error", error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to fetch account');
    }
  }

  async getUserAccounts(user_uuid: string, query: AccountQueryType) {
    try {
      const accounts = await this.prisma.account.findMany({
        where: { user_uuid, ...query },
        include: {
          logo: true,
          banner: true,
          user: {
            select: {
              id: true,
              uuid: true,
              email: true,
              role: true,
            }
          },
        },
        orderBy: { created_at: 'desc' }
      });

      return accounts;
    } catch (error) {
      throw new BadRequestException('Failed to fetch user accounts');
    }
  }

  async update(account_uuid: string, updateAccountDto: UpdateAccountDto) {
    try {
      const existingAccount = await this.prisma.account.findUnique({
        where: { uuid: account_uuid }
      });

      if (!existingAccount) {
        throw new NotFoundException('Account not found');
      }

      const account = await this.prisma.account.update({
        where: { uuid: account_uuid },
        data: {
          ...updateAccountDto,
        },
        include: {
          logo: true,
        },
      });

      return account;
    } catch (error) {
      if (error.code === 'P2002' && error.meta?.target?.includes('slug')) {
        throw new ConflictException('This slug is already taken. Please choose a different one');
      }
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to update account');
    }
  }

  async addLogo(account_uuid: string, file: Express.Multer.File) {
    try {

      const accountWithLogo = await this.prisma.account.findUnique({
        where: { uuid: account_uuid },
        select: { logo_uuid: true },
      });

      if (accountWithLogo.logo_uuid) {
        await this.documentsService.remove(accountWithLogo.logo_uuid, account_uuid);
      }

      const document = await this.documentsService.create({
        file,
        account_uuid,
        type: DocumentType.LOGO
      });

      const updatedAccount = await this.prisma.account.update({
        where: { uuid: account_uuid },
        data: { logo_uuid: document.uuid },
        include: {
          logo: true,
        },
      });

      return updatedAccount;
    } catch (error) {

      throw new BadRequestException('Failed to add logo');
    }
  }

  async addBanner(account_uuid: string, file: Express.Multer.File) {
    try {

      const accountWithBanner = await this.prisma.account.findUnique({
        where: { uuid: account_uuid },
        select: { banner_uuid: true },
      });

      if (accountWithBanner.banner_uuid) {
        await this.documentsService.remove(accountWithBanner.banner_uuid, account_uuid);
      }

      const document = await this.documentsService.create({
        file,
        account_uuid,
        type: DocumentType.BANNER
      });

      const updatedAccount = await this.prisma.account.update({
        where: { uuid: account_uuid },
        data: { banner_uuid: document.uuid },
      });

      return updatedAccount;
    } catch (error) {

      throw new BadRequestException('Failed to add banner');
    }
  }

  async removeLogo(account_uuid: string) {

    try {

      const accountWithLogo = await this.prisma.account.findUnique({
        where: { uuid: account_uuid },
        select: { logo_uuid: true },
      });

      if (!accountWithLogo) {
        throw new NotFoundException('Account not found');
      }

      await this.documentsService.remove(accountWithLogo.logo_uuid, account_uuid);

      const updatedAccount = await this.prisma.account.update({
        where: { uuid: account_uuid },
        data: { logo_uuid: null },
      });

      return updatedAccount;
    } catch (error) {
      console.log("error", error);
      throw new BadRequestException('Failed to remove logo');
    }
  }


  async removeBanner(account_uuid: string) {

    try {

      const accountWithBanner = await this.prisma.account.findUnique({
        where: { uuid: account_uuid },
        select: { banner_uuid: true },
      });

      await this.documentsService.remove(accountWithBanner.banner_uuid, account_uuid);

      const updatedAccount = await this.prisma.account.update({
        where: { uuid: account_uuid },
        data: { banner_uuid: null },
      });

      return updatedAccount;
    } catch (error) {

      throw new BadRequestException('Failed to remove logo');
    }

  }


  async uploadImages(account_uuid: string, files: Express.Multer.File[]) {
    try {

      if (!files || files.length === 0) {
        throw new BadRequestException('No files provided');
      }

      const validFiles = files.filter(file => file && file.buffer && file.originalname);
      if (validFiles.length === 0) {
        throw new BadRequestException('No valid files provided');
      }

      const imageData = await this.documentsService.createMultiple({
        files: validFiles,
        account_uuid,
        type: DocumentType.ACCOUNT_IMAGE
      });

      return imageData;
    } catch (error) {
      throw new BadRequestException(`Failed to upload images: ${error.message}`);
    }
  }

  async deleteImage(account_uuid: string, uuid: string): Promise<void> {
    await this.documentsService.remove(uuid, account_uuid);
  }


  async getAnalytics(account_uuid: string): Promise<ProviderdAnalytics> {
    try {
      const account = await this.prisma.account.findUnique({
        where: { uuid: account_uuid },
      });

      if (!account) {
        throw new NotFoundException('Account not found');
      }

      const now = DateTime.now();
      const startOfMonth = now.startOf('month').toJSDate();

      const [
        totalBookingsAll,
        totalBookingsMonth,
        totalCustomersAll,
        totalCustomersMonth,
        revenueAll,
        revenueMonth,
        statistics,
        mostBookedServices,
        profileViews,
        bookingPageViews,
        noShowRate,
        cancellationRate,
      ] = await Promise.all([
        this.prisma.booking.count({
          where: { provider_uuid: account_uuid, status: BookingStatus.COMPLETED },
        }),
        this.prisma.booking.count({
          where: { provider_uuid: account_uuid, status: BookingStatus.COMPLETED, created_at: { gte: startOfMonth } },
        }),
        this.prisma.customer.count({
          where: { provider_uuid: account_uuid },
        }),
        this.prisma.customer.count({
          where: { provider_uuid: account_uuid, created_at: { gte: startOfMonth } },
        }),
        this.prisma.booking.aggregate({
          where: { provider_uuid: account_uuid, status: BookingStatus.COMPLETED },
          _sum: { price: true },
        }),
        this.prisma.booking.aggregate({
          where: { provider_uuid: account_uuid, status: BookingStatus.COMPLETED, created_at: { gte: startOfMonth } },
          _sum: { price: true },
        }),
        this.prisma.booking.aggregate({
          where: { provider_uuid: account_uuid, status: BookingStatus.COMPLETED },
          _avg: { price: true, duration: true },
        }),
        this.prisma.booking.groupBy({
          by: ['service_uuid'],
          where: { status: BookingStatus.COMPLETED, provider_uuid: account_uuid },
          _count: { service_uuid: true },
          _sum: { price: true },
          orderBy: { _count: { service_uuid: 'desc' } },
          take: 5,
        }),
        this.prisma.analyticsEvent.count({
          where: { provider_uuid: account_uuid, type: AnalyticsEventType.PROVIDER_PAGE_VIEW },
        }),
        this.prisma.analyticsEvent.count({
          where: { provider_uuid: account_uuid, type: AnalyticsEventType.BOOKING_PAGE_VIEW },
        }),
        this.prisma.booking.aggregate({
          where: { provider_uuid: account_uuid, status: BookingStatus.NO_SHOW },
          _count: { id: true },
        }),
        this.prisma.booking.aggregate({
          where: { provider_uuid: account_uuid, status: BookingStatus.CANCELLED },
          _count: { id: true },
        }),
      ]);

      const average_booking_price = statistics._avg.price ?? 0;
      const average_booking_duration = statistics._avg.duration ?? 0;
      const no_show_rate = noShowRate._count.id ?? 0;
      const cancellation_rate = cancellationRate._count.id ?? 0;

      const serviceIds = mostBookedServices.map(s => s.service_uuid);
      const services = await this.prisma.service.findMany({
        where: { uuid: { in: serviceIds } },
      });

      const most_booked_services = mostBookedServices.map(s => ({
        name: services.find(svc => svc.uuid === s.service_uuid)?.name,
        count: s._count.service_uuid,
        profit: s._sum.price ?? 0,
      }));

      const conversionRate = profileViews > 0
        ? parseFloat(((totalBookingsAll / profileViews) * 100).toFixed(2))
        : 0;

      return {
        total_bookings: {
          all: totalBookingsAll,
          month: totalBookingsMonth,
        },
        total_customers: {
          all: totalCustomersAll,
          month: totalCustomersMonth,
        },
        total_revenue: {
          all: revenueAll._sum.price ?? 0,
          month: revenueMonth._sum.price ?? 0,
        },
        profile_views: profileViews,
        conversion_rate: conversionRate,
        average_booking_price,
        average_booking_duration,
        most_booked_services,
        no_show_rate,
        cancellation_rate,
      };
    } catch (error) {
      console.error(error);
      throw new BadRequestException('Failed to get statistics');
    }
  }

  async getAccountSeo(uuid_or_slag: string): Promise<SeoResponse> {

    try {
      const account = await this.prisma.account.findFirst({
        where: {
          OR: [
            { uuid: uuid_or_slag },
            { slug: uuid_or_slag },
          ],
        },
        include: {
          services: true,
          provider_ratings: true,
          oppening_hours: {
            orderBy: [
              { day: 'asc' },
              { open_time: 'asc' },
            ],
          },
          logo: true,
        },
      });

      if (!account) {
        throw new NotFoundException('Account not found');
      }

      const seo = await this.generateSeo(account);

      return seo;

    } catch (error) {
      console.error(error);
      throw new BadRequestException('Failed to get account seo');
    }

  }


  async remove(uuid: string) {
    try {
      const existingAccount = await this.prisma.account.findUnique({
        where: { uuid }
      });

      if (!existingAccount) {
        throw new NotFoundException('Account not found');
      }

      await this.prisma.account.delete({
        where: { uuid }
      });

      return { message: 'Account deleted successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to delete account');
    }
  }

  async archive(uuid: string) {
    try {
      const existingAccount = await this.prisma.account.findUnique({
        where: { uuid }
      });

      if (!existingAccount) {
        throw new NotFoundException('Account not found');
      }

      const account = await this.prisma.account.update({
        where: { uuid },
        data: { archived: true },
      });

      return account;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to archive account');
    }
  }

  async verify(uuid: string) {
    try {
      const existingAccount = await this.prisma.account.findUnique({
        where: { uuid }
      });

      if (!existingAccount) {
        throw new NotFoundException('Account not found');
      }

      const account = await this.prisma.account.update({
        where: { uuid },
        data: { verified: true },
      });

      return account;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to verify account');
    }
  }


  private async generateSeo(account: any): Promise<SeoResponse> {

    let averageRating = 0;
    let reviewCount = 0;

    if (account.provider_ratings && account.provider_ratings.length > 0) {
      const totalSum = account.provider_ratings.reduce(
        (sum, r) => sum + r.total,
        0
      );
      reviewCount = account.provider_ratings.length;
      averageRating = parseFloat((totalSum / reviewCount).toFixed(1));
    }

    const groupedOpeningHours = groupBy(account.oppening_hours, 'day');

    const servicesTitles = account.services.map(service => service.name);
    const serviceDescriptions = account.services.map(service => service.description);

    const metatags = {
      title: account.title,
      description: account.description,
      keywords: `${account.category}, ${account.city}, ${account.country}, appointment booking, ${account.first_name}, ${account.last_name}, ${account.title}, ${account.slug} ${servicesTitles ? `, ${servicesTitles}` : ""} ${serviceDescriptions ? `, ${serviceDescriptions}` : ""}`,
      authors: [{ name: account.title }, { name: `${account.first_name} ${account.last_name}` }],
      icons: {
        icon: [
          { url: account.logo?.url, type: "image/png" },
        ],
      },
      openGraph: {
        title: account.title,
        description: account.description,
        type: "website",
        locale: "el_GR",
        siteName: "Appointly",
        images: account.logo?.url
          ? [
            {
              url: account.logo?.url,
              width: 1200,
              height: 630,
              alt: account.title,
            },
          ]
          : [],
      },
      twitter: {
        card: "summary_large_image",
        title: account.title,
        description: account.description,
        images: account.logo?.url ? [account.logo?.url] : [],
      },
      alternates: {
        canonical: `/${account.slug}`,
      },
      other: {
        "business:contact_data:street_address": account.address,
        "business:contact_data:locality": account.city,
        "business:contact_data:postal_code": account.zip_code,
        "business:contact_data:country_name": account.country,
        "business:contact_data:email": account.email,
        "business:contact_data:phone_number": account.phone,
      },
    };


    const jsonLd = {
      "@context": "https://schema.org" as const,
      "@type": getBusinessType(account.category),
      name: account.title,
      image: account.logo?.url,
      address: {
        "@type": "PostalAddress" as const,
        addressLocality: account.city,
        addressRegion: account.country,
        streetAddress: account.address,
        postalCode: account.zip_code,
      },
      telephone: account.phone,
      url: `${process.env.LANDING_URL}/${account.slug}`,
      description: account.description,
      priceRange: "$",
      geo: account.coordinates
        ? {
          "@type": "GeoCoordinates" as const,
          latitude: account.coordinates['lat'],
          longitude: account.coordinates['lng'],
        }
        : undefined,
      openingHoursSpecification: groupedOpeningHours
        ? Object.entries(groupedOpeningHours).flatMap(([day, hoursArray]) =>
          hoursArray.map((hours: OpeningHour) => ({
            "@type": "OpeningHoursSpecification" as const,
            dayOfWeek: day.charAt(0).toUpperCase() + day.slice(1),
            opens: hours.open_time,
            closes: hours.close_time,
          }))
        )
        : undefined,
      hasOfferCatalog:
        account.services && account.services.length > 0
          ? {
            "@type": "OfferCatalog" as const,
            name: "Available Services",
            itemListElement: account.services.map((service) => ({
              "@type": "Offer" as const,
              itemOffered: {
                "@type": "Service" as const,
                name: service.name,
                description: service.description,
              },
              ...(service.price
                ? {
                  price: service.price,
                  priceCurrency: "EUR",
                }
                : {}),
            })),
          }
          : undefined,
      aggregateRating: {
        "@type": "AggregateRating" as const,
        ratingValue: averageRating || 5,
        reviewCount: reviewCount || 120,
      },
    };

    return { metatags, jsonLd };

  }
}
