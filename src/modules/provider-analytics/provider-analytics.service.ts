import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AccountType, AnalyticsEventType, BookingStatus } from 'generated/prisma/client';
import * as pLimit from 'p-limit';
import { DateTime } from 'luxon';
import { ProviderdAnalytics } from './interfaces/provider-analytics.service';
import { ProviderAnalyticsService as AiProviderAnalyticsService } from '@/shared/services/ai/services/provider-analytics.service';
import { ProviderAnalyticsQuery } from './dto/provider-analytics-query.schema';
@Injectable()
export class ProviderAnalyticsService {

  constructor(
    private readonly prisma: PrismaService,
    private readonly aiProviderAnalyticsService: AiProviderAnalyticsService,
  ) { }

  async updateProviderAnalytics(query?: ProviderAnalyticsQuery) {

    try {

      const { account_uuid, skip_last_updated } = query;

      const accounts = await this.prisma.account.findMany({
        where: {
          account_type: AccountType.PROVIDER,
          active: true,
          archived: false,
          ...(account_uuid && { uuid: account_uuid }),
        },
        include: {
          provider_ratings: true,
          provider_analytics: true,
        },
      });

      const limit = pLimit(5);
      await Promise.allSettled(
        accounts.map(account => limit(async () => {

          const analytics = await this.getAnalytics(account.uuid);

          const now = DateTime.now();
          const oneWeekAgo = now.minus({ weeks: 4 });

          const existingAnalytics = account.provider_analytics;

          const shouldUpdateRatings = skip_last_updated || !existingAnalytics?.ratings_sentiment || !existingAnalytics?.ratings_landing_sentiment || DateTime.fromJSDate(existingAnalytics.last_ratings_updated) >= oneWeekAgo;
          const shouldUpdateAnalytics = skip_last_updated || !existingAnalytics?.analytics_sentiment || DateTime.fromJSDate(existingAnalytics.last_analytics_updated) >= oneWeekAgo;

          const sentimentResults = await Promise.allSettled([
            shouldUpdateRatings
              ? this.aiProviderAnalyticsService.generateProviderRatingsSentiment(account.provider_ratings)
              : Promise.resolve(null),
            shouldUpdateRatings
              ? this.aiProviderAnalyticsService.generateLandingRatingsSentiment(account.provider_ratings)
              : Promise.resolve(null),
            shouldUpdateAnalytics
              ? this.aiProviderAnalyticsService.generateProviderAnalyticsSentiment(analytics)
              : Promise.resolve(null),
          ]);

          const ratingsSentiment = sentimentResults[0].status === 'fulfilled' ? sentimentResults[0].value : null;
          const landingRatingsSentiment = sentimentResults[1].status === 'fulfilled' ? sentimentResults[1].value : null;
          const analyticsSentiment = sentimentResults[2].status === 'fulfilled' ? sentimentResults[2].value : null;

          for (const result of sentimentResults) {
            if (result.status === 'rejected') {
              console.error('Failed to generate sentiment:', result.reason);
            }
          }

          const updateData: any = {
            ...analytics,
          };

          if (shouldUpdateRatings) {
            updateData.ratings_sentiment = ratingsSentiment;
            updateData.ratings_landing_sentiment = landingRatingsSentiment;
            updateData.last_ratings_updated = now.toJSDate();
          }

          if (shouldUpdateAnalytics) {
            updateData.analytics_sentiment = analyticsSentiment;
            updateData.last_analytics_updated = now.toJSDate();
          }

          return await this.prisma.providerAnalytics.upsert({
            where: { account_uuid: account.uuid },
            update: updateData,
            create: {
              account: { connect: { uuid: account.uuid } },
              ...updateData,
              ratings_landing_sentiment: landingRatingsSentiment,
              analytics_sentiment: analyticsSentiment,
              ratings_sentiment: ratingsSentiment,
            },
          });
        }))
      );

      return { message: 'Provider analytics updated successfully' };

    } catch (error) {
      throw new BadRequestException('Failed to update provider analytics');

    }

  }

  async findOne(account_uuid: string) {

    try {

      const analytics = await this.prisma.providerAnalytics.findUnique({
        where: { account_uuid },
      });

      if (!analytics) {
        return null;
      }

      return analytics;

    } catch (error) {
      throw new BadRequestException('Failed to fetch provider analytics');
    }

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
        booking_page_views: bookingPageViews,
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

}
