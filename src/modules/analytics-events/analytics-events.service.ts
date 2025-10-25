import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../core/databases/prisma/prisma.service';
import { CreateAnalyticsEventDto } from './dto/create-analytics-event.dto';
import { UpdateAnalyticsEventDto } from './dto/update-analytics-event.dto';
import { AnalyticsEventQueryType } from './dto/analytics-event-query.dto';
import { AnalyticsEventType, Prisma } from 'generated/prisma';

@Injectable()
export class AnalyticsEventsService {
  constructor(private readonly prisma: PrismaService) { }

  async create(createAnalyticsEventDto: CreateAnalyticsEventDto) {
    try {

      const promises = [
        new Promise(async (resolve, reject) => {
          const analyticsEvent = await this.prisma.analyticsEvent.create({
            data: createAnalyticsEventDto
          });
          resolve(analyticsEvent);
        }),
        new Promise(async (resolve, reject) => {
          if (createAnalyticsEventDto.type === AnalyticsEventType.CAMPAIGN_PROVIDER_PAGE_VIEW) {
            await this.prisma.campaign.update({
              where: { uuid: createAnalyticsEventDto.campaign_uuid },
              data: {
                clicked_count: {
                  increment: 1,
                },
              },
            });
          }
          resolve(null);
        }),
      ]

      const [analyticsEvent, _] = await Promise.all(promises);

      return analyticsEvent;
    } catch (error) {
      throw new BadRequestException(`Failed to create analytics event: ${error.message}`);
    }
  }

  async trackEmailOpen(booking_uuid: string) {

    try {

      const booking = await this.prisma.booking.findFirst({
        where: {
          uuid: booking_uuid
        }
      })

      if (!booking) {
        return null;
      }

      const event = await this.prisma.analyticsEvent.create({
        data: {
          provider_uuid: booking.provider_uuid,
          booking_uuid: booking_uuid,
          type: AnalyticsEventType.EMAIL_OPENED,
        },
      });

      return event;

    } catch (error) {
      console.error('Error tracking email open', error);
    }

  }

  async trackCampaignEmailOpen(campaign_uuid: string) {
    try {
      const campaign = await this.prisma.campaign.findFirst({
        where: { uuid: campaign_uuid }
      });

      if (!campaign) {
        return null;
      }

      const [event] = await Promise.all([
        this.prisma.analyticsEvent.create({
          data: {
            provider_uuid: campaign.account_uuid,
            campaign_uuid: campaign_uuid,
            type: AnalyticsEventType.CAMPAIGN_EMAIL_OPENED,
          },
        }),
        this.prisma.campaign.update({
          where: { uuid: campaign_uuid },
          data: {
            opened_count: {
              increment: 1,
            },
          },
        })
      ]);

      return event;

    } catch (error) {
      console.error('Error tracking campaign open', error);
    }
  }

  async findAll(query: AnalyticsEventQueryType, account_uuid?: string) {
    try {
      const {
        page,
        limit,
        provider_uuid,
        service_uuid,
        booking_uuid,
        type,
        start_date,
        end_date,
        sort_by,
        sort_order,
      } = query;

      const where: Prisma.AnalyticsEventWhereInput = {};

      if (account_uuid) {
        where.provider_uuid = account_uuid;
      }

      if (provider_uuid) {
        where.provider_uuid = provider_uuid;
      }

      if (service_uuid) {
        where.service_uuid = service_uuid;
      }

      if (booking_uuid) {
        where.booking_uuid = booking_uuid;
      }

      if (type) {
        where.type = type;
      }

      if (start_date || end_date) {
        where.created_at = {};
        if (start_date) {
          where.created_at.gte = new Date(start_date);
        }
        if (end_date) {
          where.created_at.lte = new Date(end_date);
        }
      }

      const [analyticsEvents, total] = await Promise.all([
        this.prisma.analyticsEvent.findMany({
          where,
          orderBy: {
            [sort_by]: sort_order,
          },
          skip: (page - 1) * limit,
          take: limit,
        }),
        this.prisma.analyticsEvent.count({ where }),
      ]);

      return {
        data: analyticsEvents,
        pagination: {
          page,
          limit,
          total,
          total_pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw new BadRequestException(`Failed to fetch analytics events: ${error.message}`);
    }
  }

  async findOne(uuid: string) {
    try {
      const analyticsEvent = await this.prisma.analyticsEvent.findUnique({
        where: { uuid },
      });

      if (!analyticsEvent) {
        throw new NotFoundException('Analytics event not found');
      }

      return analyticsEvent;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Failed to fetch analytics event: ${error.message}`);
    }
  }

  async update(uuid: string, updateAnalyticsEventDto: UpdateAnalyticsEventDto) {
    try {
      const analyticsEvent = await this.prisma.analyticsEvent.findUnique({
        where: { uuid },
      });

      if (!analyticsEvent) {
        throw new NotFoundException('Analytics event not found');
      }

      const updatedAnalyticsEvent = await this.prisma.analyticsEvent.update({
        where: { uuid },
        data: updateAnalyticsEventDto,
      });

      return updatedAnalyticsEvent;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Failed to update analytics event: ${error.message}`);
    }
  }

  async remove(uuid: string) {
    try {
      const analyticsEvent = await this.prisma.analyticsEvent.findUnique({
        where: { uuid },
      });

      if (!analyticsEvent) {
        throw new NotFoundException('Analytics event not found');
      }

      await this.prisma.analyticsEvent.delete({
        where: { uuid },
      });

      return { message: 'Analytics event deleted successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Failed to delete analytics event: ${error.message}`);
    }
  }
}
