import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../core/databases/prisma/prisma.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';
import { RatingQueryType } from './dto/rating-query.dto';
import { ProviderAverageRating } from './interfaces/rating.interface';
import { BookingStatus, CreditsUsageContext, CreditsUsageType, Prisma } from 'generated/prisma';
import { AiRatingsService } from '@/shared/services/ai/services/ratings.service';
import { CreditsUsageService } from '../credits-usage/credits-usage.service';
import { CreditsEstimationCosts } from '@/shared/config/credits';
@Injectable()
export class RatingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly aiRatingsService: AiRatingsService,
    private readonly creditsUsageService: CreditsUsageService) { }

  async create(createRatingDto: CreateRatingDto) {
    try {
      const booking = await this.prisma.booking.findUnique({
        where: { uuid: createRatingDto.booking_uuid },
      });

      if (!booking || booking.status !== BookingStatus.COMPLETED) {
        throw new NotFoundException('Booking not found');
      }

      const existingRating = await this.prisma.rating.findFirst({
        where: {
          booking_uuid: createRatingDto.booking_uuid,
          provider_uuid: booking.provider_uuid,
          client_uuid: booking.client_uuid,
        },
      });

      if (existingRating) {
        throw new ConflictException('You have already created a review for this booking');
      }

      const total = Math.round(
        (createRatingDto.punctuality +
          createRatingDto.friendliness +
          createRatingDto.professionalism +
          createRatingDto.experience +
          createRatingDto.trustworthiness) /
        5
      );

      const rating = await this.prisma.rating.create({
        data: {
          ...createRatingDto,
          provider_uuid: booking.provider_uuid,
          client_uuid: booking.client_uuid,
          service_uuid: booking.service_uuid,
          total,
        }
      });

      return rating;

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async findAll(query: RatingQueryType) {
    try {
      const {
        page = 1,
        limit = 10,
        provider_uuid,
        client_uuid,
        booking_uuid,
        service_uuid,
      } = query;

      const where: any = {};

      if (provider_uuid) {
        where.provider_uuid = provider_uuid;
      }

      if (client_uuid) {
        where.client_uuid = client_uuid;
      }

      if (booking_uuid) {
        where.booking_uuid = booking_uuid;
      }

      if (service_uuid) {
        where.service_uuid = service_uuid;
      }

      const orderBy = query.order_direction === 'asc' ? 'asc' : 'desc';
      const orderByField = query.order_by ? query.order_by : 'created_at';
      const orderByClause: any = { [orderByField]: orderBy };

      const [ratings, total] = await Promise.all([
        this.prisma.rating.findMany({
          where,
          include: {
            client: {
              include: {
                client_customers: {
                  where: {
                    provider_uuid: provider_uuid,
                  },
                },
              },
            },
            service: true,
            provider: {
              include: {
                logo: true,
              },
            },
          },
          orderBy: orderByClause,
          skip: (page - 1) * limit,
          take: limit,
        }),
        this.prisma.rating.count({ where }),
      ]);

      const total_pages = Math.ceil(total / limit);
      const has_next = page < total_pages;
      const has_prev = page > 1;

      return {
        data: ratings,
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

  async findOneByBookingUuid(booking_uuid: string) {
    try {
      const rating = await this.prisma.rating.findFirst({
        where: { booking_uuid },
        include: {
          provider: {
            include: {
              logo: true,
            },
          }
        },
      });

      if (!rating) {
        throw new NotFoundException('Rating not found');
      }

      return rating;

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async findOne(uuid: string, account_uuid: string) {
    try {
      const rating = await this.prisma.rating.findUnique({
        where: {
          uuid,
          provider_uuid: account_uuid,
        },
        include: {
          client: true,
          service: true,
        },
      });

      if (!rating) {
        throw new NotFoundException('Rating not found');
      }


      return rating;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async update(uuid: string, updateRatingDto: UpdateRatingDto, account_uuid: string) {
    try {
      const rating = await this.prisma.rating.findUnique({
        where: { uuid, provider_uuid: account_uuid },
      });

      if (!rating) {
        throw new NotFoundException('Rating not found');
      }

      const total = Math.round(
        ((updateRatingDto.punctuality ?? rating.punctuality) +
          (updateRatingDto.friendliness ?? rating.friendliness) +
          (updateRatingDto.professionalism ?? rating.professionalism) +
          (updateRatingDto.experience ?? rating.experience) +
          (updateRatingDto.trustworthiness ?? rating.trustworthiness)) /
        5
      );

      const updatedRating = await this.prisma.rating.update({
        where: { uuid },
        data: {
          ...updateRatingDto,
          total,
        }
      });

      return updatedRating;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async remove(uuid: string, account_uuid: string) {
    try {
      const rating = await this.prisma.rating.findUnique({
        where: { uuid, provider_uuid: account_uuid },
      });

      if (!rating) {
        throw new NotFoundException('Rating not found');
      }

      await this.prisma.rating.delete({
        where: { uuid, provider_uuid: account_uuid },
      });

      return { message: 'Rating deleted successfully' };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async getProviderAverageRating(account_uuid: string): Promise<ProviderAverageRating> {
    try {
      const ratings = await this.prisma.rating.findMany({
        where: { provider_uuid: account_uuid },
      });

      if (ratings.length === 0) {
        return {
          average_rating: 0,
          total_ratings: 0,
          ratings_breakdown: {
            punctuality: 0,
            friendliness: 0,
            professionalism: 0,
            experience: 0,
            trustworthiness: 0,
          },
          ratings_average: {},
        };
      }

      const sum = ratings.reduce(
        (acc, rating) => ({
          punctuality: acc.punctuality + rating.punctuality,
          friendliness: acc.friendliness + rating.friendliness,
          professionalism: acc.professionalism + rating.professionalism,
          experience: acc.experience + rating.experience,
          trustworthiness: acc.trustworthiness + rating.trustworthiness,
          total: acc.total + rating.total,
        }),
        {
          punctuality: 0,
          friendliness: 0,
          professionalism: 0,
          experience: 0,
          trustworthiness: 0,
          total: 0,
        }
      );

      const count = ratings.length;

      const providerAnalytics = await this.prisma.providerAnalytics.findUnique({
        where: { account_uuid },
        select: {
          ratings_landing_sentiment: true,
        }
      });

      const ratingsAverage = ratings.reduce((acc, rating) => {
        const average = (Math.round((rating.total ?? 0) * 10) / 10).toString();
        acc[average] = (acc[average] ?? 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      return {
        average_rating: Math.round((sum.total / count) * 10) / 10,
        total_ratings: count,
        ratings_landing_sentiment: providerAnalytics?.ratings_landing_sentiment,
        ratings_breakdown: {
          punctuality: Math.round((sum.punctuality / count) * 10) / 10,
          friendliness: Math.round((sum.friendliness / count) * 10) / 10,
          professionalism: Math.round((sum.professionalism / count) * 10) / 10,
          experience: Math.round((sum.experience / count) * 10) / 10,
          trustworthiness: Math.round((sum.trustworthiness / count) * 10) / 10,
        },
        ratings_average: ratingsAverage,
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async generateAiRatingResponse(uuid: string, account_uuid: string): Promise<string> {

    try {
      const rating = await this.prisma.rating.findUnique({
        where: { uuid, provider_uuid: account_uuid },
      });

      if (!rating) {
        throw new NotFoundException('Rating not found');
      }

      await this.creditsUsageService.preCheckCredits(account_uuid, CreditsEstimationCosts.ratings);

      const response = await this.aiRatingsService.generateRatingResponse(rating.comment);

      setImmediate(async () => {
        await this.creditsUsageService.useCredits(account_uuid, {
          amount: response.usage?.totalCost ?? 0,
          tokens: response.usage?.totalTokens ?? 0,
          type: CreditsUsageType.AI,
          context: CreditsUsageContext.RATING,
        });
      });

      return response.response;

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async getProviderAverageRatingsByCustomers(provider_uuid: string): Promise<Record<string, number>> {
    try {
      const ratings = await this.prisma.rating.findMany({
        where: { provider_uuid },
        select: {
          client_uuid: true,
          total: true,
        },
      });


      const customerRatings = new Map<string, number[]>();

      ratings.forEach(rating => {
        if (!customerRatings.has(rating.client_uuid)) {
          customerRatings.set(rating.client_uuid, []);
        }
        customerRatings.get(rating.client_uuid)!.push(rating.total);
      });

      const customerAverages: Record<string, number> = {};

      customerRatings.forEach((ratings, client_uuid) => {
        const average = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
        customerAverages[client_uuid] = Math.round(average * 10) / 10;
      });

      return customerAverages;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
