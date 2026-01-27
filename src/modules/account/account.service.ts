import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { AccountQueryType } from './dto/account-query.schema';
import { AuthResponse } from '../auth/entities/auth-response.entity';
import { CreateJwtService } from '@/shared/utils/jwt/jwt.service';
import { DocumentsService } from '../documents/documents.service';
import { groupBy } from 'lodash';
import { AccountType, DocumentType, OpeningHour } from 'generated/prisma';
import { SeoResponse, OnboardingStatus, GenerateSeoOptions } from './interfaces/account.interface';
import { getBusinessType } from '@/shared/config/account/account-categories';
import { ProviderdAnalytics } from '../provider-analytics/interfaces/provider-analytics.service';
import { ProviderAnalyticsService } from '../provider-analytics/provider-analytics.service';
import { ConfigService } from '@nestjs/config';
import { CountryData, CountryLocales } from '@/shared/config/account/account-countries';
import { AppUrls } from '@/shared/config/app-urls';
import { HelperDocumentsService } from '../helper-documents/helper-documents.service';
import { StripeCouponsService } from '@/integrations/stripe/services/stripe-coupons.service';
import { StripeAccountsService } from '@/integrations/stripe/services/stripe-accounts..service';
import { ServicesService } from '../services/services.service';
import { ProviderIndexingService } from '@/shared/services/provider-indexing/provider-indexing.service';
import { ProviderEmployeesService } from '../provider-employees/provider-employees.service';
import { ImageService } from '@/shared/services/image/image.service';

@Injectable()
export class AccountService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly documentsService: DocumentsService,
    private readonly providerAnalyticsService: ProviderAnalyticsService,
    private readonly jwtService: CreateJwtService,
    private readonly configService: ConfigService,
    private readonly helperDocumentsService: HelperDocumentsService,
    private readonly servicesService: ServicesService,
    private readonly stripeAccountsService: StripeAccountsService,
    private readonly stripeCouponsService: StripeCouponsService,
    private readonly providerIndexingService: ProviderIndexingService,
    private readonly providerEmployeesService: ProviderEmployeesService,
    private readonly imageService: ImageService,
  ) { }

  async create(user_uuid: string, createAccountDto: CreateAccountDto): Promise<AuthResponse> {

    try {

      if (createAccountDto.account_type !== AccountType.PROVIDER) {
        throw new BadRequestException('Invalid account type');
      }

      const existingAccount = await this.prisma.account.findFirst({
        where: {
          AND: {
            user_uuid: user_uuid,
            account_type: createAccountDto.account_type
          }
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

      await this.prisma.user.update({
        where: { uuid: user_uuid },
        data: {
          phone_country_code: createAccountDto.phone_country_code,
        },
      });

      const userWithAccounts = await this.prisma.user.findUnique({
        where: { uuid: user_uuid },
        include: {
          accounts: {
            where: {
              account_type: {
                not: {
                  in: [AccountType.CUSTOMER],
                }
              },
            },
          }
        },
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
      throw new BadRequestException(error.message || 'Failed to create account');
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
            },
            orderBy: {
              order: 'asc'
            },
          }
        },
      });

      if (!account) {
        throw new NotFoundException('Account not found');
      }

      return account;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to fetch account');
    }
  }


  async findProvider(uuid_or_slug: string) {
    try {

      const account = await this.prisma.account.findFirst({
        where: { OR: [{ uuid: uuid_or_slug }, { slug: uuid_or_slug }], archived: false },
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
          account_theme: true,
          images: {
            where: {
              type: DocumentType.ACCOUNT_IMAGE
            },
            orderBy: {
              order: 'asc'
            },
          },
        },
      });

      if (!account) {
        throw new NotFoundException('Account not found');
      }

      if (account.oppening_hours?.length) {
        (account as any).oppening_hours = groupBy(account.oppening_hours, 'day');
      }

      const seo = await this.generateSeo(account, { metadata: false, json_ld: true });

      (account as any).seo = seo;

      return account;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to fetch account');
    }
  }

  async findProviderForBooking(uuid_or_slug: string) {

    try {

      const account = await this.prisma.account.findFirst({
        where: { OR: [{ uuid: uuid_or_slug }, { slug: uuid_or_slug }], archived: false },
        include: {
          services: {
            where: {
              visible: true,
            },
            include: {
              images: true,
            }
          },
          logo: true,
        },
      });

      if (!account) {
        throw new NotFoundException('Account not found');
      }

      return account;

    } catch (error) {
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
          metadata: {
            ...(existingAccount.metadata as Record<string, any> ?? {}),
            ...(updateAccountDto.metadata as Record<string, any> ?? {}),
          }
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
    try {
      await this.documentsService.remove(uuid, account_uuid);
    } catch (error) {
      throw new BadRequestException(`Failed to delete image: ${error.message}`);
    }
  }

  async reorderImages(account_uuid: string, images: { uuid: string, order: number }[]): Promise<void> {
    try {
      await this.documentsService.reorder(images, account_uuid);
    } catch (error) {
      throw new BadRequestException(`Failed to reorder images: ${error.message}`);
    }
  }


  async getAnalytics(account_uuid: string): Promise<ProviderdAnalytics> {
    try {
      return this.providerAnalyticsService.getAnalytics(account_uuid);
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

      const seo = await this.generateSeo(account, { metadata: true, json_ld: true });

      return seo;

    } catch (error) {
      console.error(error);
      throw new BadRequestException('Failed to get account seo');
    }

  }


  async remove(uuid: string) {

    try {

      const account = await this.prisma.account.findUnique({
        where: { uuid },
        include: {
          coupons: true,
          employees: true
        },
      });

      if (!account) {
        throw new NotFoundException('Account not found');
      }

      await Promise.all([
        this.helperDocumentsService.removeAllHelperDocuments(account.uuid),
        this.providerIndexingService.removeProviderIndexing(account.uuid),
        this.documentsService.removeAllByAccount(account.uuid),
        Promise.all(account.coupons.map(coupon => this.stripeCouponsService.deleteCoupon(coupon.stripe_coupon_id, undefined))),
        this.prisma.booking.deleteMany({
          where: {
            provider_uuid: account.uuid,
          },
        }),
        this.servicesService.removeAllByAccount(account.uuid),
        this.stripeAccountsService.deleteConnectAccount(account.stripe_account_id),
        Promise.all(account.employees.map(employee =>
          this.providerEmployeesService.remove(employee.uuid, account.uuid)
        )),
      ]);

      await this.prisma.account.delete({
        where: { uuid },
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


  private async generateSeo(account: any, options?: GenerateSeoOptions): Promise<SeoResponse> {

    const { metadata = true, json_ld = true } = options;

    let metatags = undefined;
    let jsonLd = undefined;

    const { url } = account.logo;

    if (metadata) {


      const servicesTitles = account.services.map(service => service.name).join(', ');
      const serviceDescriptions = account.services.map(service => service.description).join(', ');

      let icons = undefined;
      if (url) {
        const [icon32, icon16, apple180] = await Promise.all([
          this.imageService.resizeFromUrl(url, 32),
          this.imageService.resizeFromUrl(url, 16),
          this.imageService.resizeFromUrl(url, 180),
        ]);

        icons = {
          icon: [
            { url: icon32, type: 'image/png', sizes: '32x32' },
            { url: icon16, type: 'image/png', sizes: '16x16' },
          ],
          apple: [
            { url: apple180, type: 'image/png', sizes: '180x180' },
          ],
          shortcut: [
            { url: icon32, type: 'image/png' },
          ],
        };
      }

      metatags = {
        title: account.title,
        description: account.description,
        keywords: `${getBusinessType(account.category)}, ${account.city}, ${account.country}, appointment booking, ${account.first_name}, ${account.last_name}, ${account.title}, ${account.slug} ${servicesTitles ? `${servicesTitles}` : ""} ${serviceDescriptions ? `${serviceDescriptions}` : ""}`,
        authors: [{ name: account.title }, { name: `${account.first_name} ${account.last_name}` }],
        icons,
        openGraph: {
          title: account.title,
          description: account.description,
          type: "website",
          locale: CountryLocales[account.country],
          siteName: account.title,
          images: url
            ? [
              {
                url: url,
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
          images: url ? [url] : [],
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
          "business:contact_data:phone_number": `${account.phone_country_code} ${account.phone}`,
        },
      };

    }


    if (json_ld) {
      let averageRating = 0;
      let reviewCount = 0;

      const groupedOpeningHours = groupBy(account.oppening_hours, 'day');

      if (account.provider_ratings && account.provider_ratings.length > 0) {
        const totalSum = account.provider_ratings.reduce(
          (sum, r) => sum + r.total,
          0
        );
        reviewCount = account.provider_ratings.length;
        averageRating = parseFloat((totalSum / reviewCount).toFixed(1));
      }
      jsonLd = {
        "@context": "https://schema.org" as const,
        "@type": getBusinessType(account.category),
        name: account.title,
        image: url,
        address: {
          "@type": "PostalAddress" as const,
          addressLocality: account.city,
          addressRegion: account.country,
          streetAddress: account.address,
          postalCode: account.zip_code,
        },
        telephone: account.phone,
        url: AppUrls.provider_page(account.slug),
        description: account.description,
        priceRange: CountryData[account.country].currency_sumbol,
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
          account?.services?.length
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
                    priceCurrency: CountryData[account.country].currency.toUpperCase(),
                  }
                  : {}),
              })),
            }
            : undefined,
        aggregateRating: {
          "@type": "AggregateRating" as const,
          ratingValue: averageRating || 5,
          reviewCount: reviewCount || 25,
        },
      };
    }

    return { metatags, jsonLd };

  }

  async checkOnboardingStatus(account_uuid: string): Promise<OnboardingStatus> {
    try {
      const account = await this.prisma.account.findUnique({
        where: { uuid: account_uuid },
        include: {
          oppening_hours: true,
          services: true,
          account_theme: true,
          images: true,
        },
      });

      if (!account) {
        throw new NotFoundException('Account not found');
      }

      const openingHoursCount = account.oppening_hours?.length || 0;

      const servicesCount = account.services?.length || 0;

      const customersCount = await this.prisma.customer.count({
        where: { provider_uuid: account_uuid },
      });

      return {
        has_opening_hours: openingHoursCount > 0,
        has_service: servicesCount >= 1,
        has_logo: !!account.logo_uuid,
        has_theme: !!account.account_theme,
        has_customer: customersCount >= 1,
        has_stripe_account: !!account.stripe_account_id,
        has_images: account.images?.length > 0,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to check onboarding status');
    }
  }

}
