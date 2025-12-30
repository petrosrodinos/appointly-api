import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { PaginatedCampaignsResponse, CampaignAnalyticsResponse, CustomerSegment, CustomerSegmentResponse } from './interfaces/campaign.interface';
import { Campaign, CampaignStatus, SegmentType, CustomerTag, MessageChannel, Account, MessageTemplate, BookingStatus, CreditsUsageType, CreditsUsageContext, Voices } from 'generated/prisma';
import { DateTime } from 'luxon';
import { CampaignQueryType, CustomerSegmentQueryType, GenerateCampaignContentQueryType } from './dto/campaign-query.schema';
import { RatingsService } from '../ratings/ratings.service';
import { CampaignMessageEmailService } from '@/shared/services/email/services/campaign-message-email.service';
import { CampaignMessageSmsService } from '@/shared/services/sms/services/campaign-message-sms.service';
import { AiCampaignsService } from '@/shared/services/ai/services/campaigns.service';
import { CreditsCosts, CreditsEstimationCosts } from '@/shared/config/credits';
import { CreditsUsageService } from '../credits-usage/credits-usage.service';
import { CampaignMessageCallService } from '@/shared/services/call/services/campaign-message-call.service';

@Injectable()
export class CampaignsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ratingsService: RatingsService,
    private readonly campaignMessageEmailService: CampaignMessageEmailService,
    private readonly campaignMessageSmsService: CampaignMessageSmsService,
    private readonly aiCampaignsService: AiCampaignsService,
    private readonly campaignMessageCallService: CampaignMessageCallService,
    private readonly creditsUsageService: CreditsUsageService,
  ) { }

  async create(account_uuid: string, createCampaignDto: CreateCampaignDto): Promise<Campaign> {

    try {

      if (createCampaignDto.service_uuid) {
        const service = await this.prisma.service.findUnique({
          where: { uuid: createCampaignDto.service_uuid, account_uuid },
        });

        if (!service) {
          throw new NotFoundException('Service not found');
        }
      }

      createCampaignDto.voice_uuid = createCampaignDto.voice_uuid?.trim() ? createCampaignDto.voice_uuid.trim() : null;

      if (createCampaignDto.channel === MessageChannel.CALL && !createCampaignDto.voice_uuid) {
        throw new BadRequestException('Voice not found');
      }

      if (createCampaignDto.voice_uuid) {

        const voice = await this.prisma.voices.findUnique({
          where: { uuid: createCampaignDto.voice_uuid, account_uuid },
        });

        if (!voice) {
          throw new NotFoundException('Voice not found');
        }

      }

      const query: CustomerSegmentQueryType = {
        channel: createCampaignDto.channel,
        segment_type: createCampaignDto.segment_type,
        ...(createCampaignDto.filters as any),
      }

      const { segmentCount, cost } = await this.getCustomersByFilters(account_uuid, query);

      let message_template = null;

      if (createCampaignDto.original_template_uuid) {

        message_template = await this.prisma.messageTemplate.findUnique({
          where: {
            account_uuid,
            uuid: createCampaignDto.original_template_uuid
          }
        });

        if (!message_template) {
          throw new NotFoundException('Template not found');
        }

      } else {

        message_template = await this.prisma.messageTemplate.create({
          data: {
            account_uuid,
            name: createCampaignDto.name,
            content: createCampaignDto.content,
            channel: createCampaignDto.channel,
            voice_uuid: createCampaignDto.voice_uuid,
            ...(createCampaignDto.subject && createCampaignDto.subject.trim() && { subject: createCampaignDto.subject }),
          }
        })
      }

      const campaign = await this.prisma.campaign.create({
        data: {
          account_uuid,
          name: createCampaignDto.name,
          description: createCampaignDto.description,
          subject: createCampaignDto.subject,
          content: createCampaignDto.content,
          service_uuid: createCampaignDto.service_uuid,
          voice_uuid: createCampaignDto.voice_uuid,
          type: createCampaignDto.type,
          channel: createCampaignDto.channel,
          segment_type: createCampaignDto.segment_type,
          status: createCampaignDto.status,
          to_sent_count: segmentCount,
          cost: cost,
          filters: createCampaignDto.filters,
          send_at: createCampaignDto.send_at ? new Date(createCampaignDto.send_at) : new Date(),
          recurring: createCampaignDto.recurring,
          recurring_rule: createCampaignDto.recurring_rule,
          metadata: createCampaignDto.metadata,
          enabled: createCampaignDto.enabled ?? false,
          original_template_uuid: message_template.uuid
        }
      });


      if (campaign.enabled) {

        await this.creditsUsageService.preCheckCredits(account_uuid, campaign.cost.toNumber());

        setImmediate(async () => {
          try {
            await this.runCampaign(campaign.uuid, campaign.account_uuid);
          } catch (err) {
            console.error('Error running campaign in background:', err);
          }
        });
      }

      return campaign;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async findAll(account_uuid: string, query: CampaignQueryType): Promise<PaginatedCampaignsResponse> {
    try {
      const where: any = { account_uuid };

      if (query.status) {
        where.status = query.status;
      }

      if (query.type) {
        where.type = query.type;
      }

      if (query.channel) {
        where.channel = query.channel;
      }

      if (query.segment_type) {
        where.segment_type = query.segment_type;
      }

      if (query.service_uuid) {
        where.service_uuid = query.service_uuid;
      }

      if (query.recurring !== undefined) {
        where.recurring = query.recurring;
      }

      if (query.search) {
        where.OR = [
          { name: { contains: query.search, mode: 'insensitive' } },
          { description: { contains: query.search, mode: 'insensitive' } },
        ];
      }

      const orderBy = query.order_direction === 'asc' ? 'asc' : 'desc';
      const orderByField = query.order_by ? query.order_by : 'created_at';

      const page = query.page || 1;
      const limit = query.limit || 10;
      const skip = (page - 1) * limit as number;

      const [campaigns, total] = await Promise.all([
        this.prisma.campaign.findMany({
          where,
          orderBy: { [orderByField as string]: orderBy },
          skip,
          take: limit as number,
        }),
        this.prisma.campaign.count({ where }),
      ]);

      const total_pages = Math.ceil(total / limit as number);
      const has_next = page < total_pages;
      const has_prev = page > 1;

      return {
        data: campaigns,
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

  async findOne(uuid: string, account_uuid: string): Promise<Campaign> {
    try {
      const campaign = await this.prisma.campaign.findUnique({
        where: { uuid, account_uuid },
        include: {
          service: true,
          original_template: true,
          voice: true,
        },
      });

      if (!campaign) {
        throw new NotFoundException('Campaign not found');
      }

      return campaign;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async update(uuid: string, account_uuid: string, updateCampaignDto: UpdateCampaignDto): Promise<Campaign> {

    try {

      const existingCampaign = await this.prisma.campaign.findUnique({
        where: { uuid, account_uuid },
        include: {
          account: true,
        },
      });

      if (!existingCampaign) {
        throw new NotFoundException('Campaign not found');
      }

      if (updateCampaignDto.service_uuid) {
        const service = await this.prisma.service.findUnique({
          where: { uuid: updateCampaignDto.service_uuid, account_uuid },
        });

        if (!service) {
          throw new NotFoundException('Service not found');
        }
      }

      updateCampaignDto.voice_uuid = updateCampaignDto.voice_uuid?.trim() ? updateCampaignDto.voice_uuid.trim() : null;


      if (updateCampaignDto.voice_uuid) {
        const voice = await this.prisma.voices.findUnique({
          where: { uuid: updateCampaignDto.voice_uuid, account_uuid },
        });

        if (!voice) {
          throw new NotFoundException('Voice not found');
        }
      }

      const { channel, ...campaignFields } = updateCampaignDto;

      const updateData: any = { ...campaignFields };

      if (updateCampaignDto.send_at) {
        updateData.send_at = DateTime
          .fromISO(updateCampaignDto.send_at, { zone: existingCampaign.account.timezone })
          .toUTC()
          .toJSDate();
      }

      const updatedCampaign = await this.prisma.campaign.update({
        where: { uuid, account_uuid },
        data: {
          ...updateData,
        }
      });

      return updatedCampaign;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async remove(uuid: string, account_uuid: string): Promise<void> {

    try {

      const campaign = await this.prisma.campaign.findUnique({
        where: { uuid, account_uuid },
      });

      if (!campaign) {
        throw new NotFoundException('Campaign not found');
      }

      await this.prisma.campaign.delete({
        where: { uuid },
      });

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async duplicate(uuid: string, account_uuid: string): Promise<Campaign> {

    try {

      const campaign: Campaign | null = await this.prisma.campaign.findUnique({
        where: { uuid, account_uuid }
      });

      if (!campaign) {
        throw new NotFoundException('Campaign not found');
      }

      delete campaign.id;
      delete campaign.uuid;

      const duplicatedCampaign = await this.prisma.campaign.create({
        data: {
          ...campaign,
          name: `${campaign.name} (Copy)`,
          enabled: false,
          status: CampaignStatus.DRAFT,
          sent_count: 0,
          delivered_count: 0,
          opened_count: 0,
          clicked_count: 0,
          failed_count: 0,
        },
      });

      return duplicatedCampaign;

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }


  async getCustomersBySegment(account_uuid: string, query: CustomerSegmentQueryType): Promise<CustomerSegment> {

    try {

      const { segmentCount, total_customers, percentage, cost } = await this.getCustomersByFilters(account_uuid, query);

      const account = await this.prisma.account.findUnique({
        where: { uuid: account_uuid },
        select: { credits: true },
      });

      const has_enough_credits = account.credits.toNumber() >= cost;
      const missing_credits = cost - account.credits.toNumber();

      return {
        count: segmentCount,
        percentage,
        total_customers,
        cost,
        has_enough_credits,
        missing_credits,
      };

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async getAnalytics(account_uuid: string): Promise<CampaignAnalyticsResponse> {
    try {
      const campaigns = await this.prisma.campaign.findMany({
        where: { account_uuid },
      });

      const total_campaigns = campaigns.length;
      const active_campaigns = campaigns.filter(c => c.recurring && c.status === CampaignStatus.SENDING && c.enabled).length;
      const total_sent = campaigns.reduce((sum, c) => sum + c.sent_count, 0);
      const total_delivered = campaigns.reduce((sum, c) => sum + c.delivered_count, 0);
      const total_opened = campaigns.reduce((sum, c) => sum + c.opened_count, 0);
      const total_clicked = campaigns.reduce((sum, c) => sum + c.clicked_count, 0);

      const delivery_rate = total_sent > 0 ? (total_delivered / total_sent) * 100 : 0;
      const open_rate = total_delivered > 0 ? (total_opened / total_delivered) * 100 : 0;
      const click_rate = total_opened > 0 ? (total_clicked / total_opened) * 100 : 0;

      return {
        total_campaigns,
        active_campaigns,
        total_sent,
        total_delivered,
        total_opened,
        total_clicked,
        delivery_rate: Math.round(delivery_rate * 100) / 100,
        open_rate: Math.round(open_rate * 100) / 100,
        click_rate: Math.round(click_rate * 100) / 100,
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async runCampaign(uuid: string, account_uuid: string): Promise<Campaign> {

    try {

      const campaign = await this.prisma.campaign.findUnique({
        where: { uuid, account_uuid },
        include: {
          account: {
            include: {
              logo: true,
            },
          },
          voice: true,
        },
      });

      if (!campaign || campaign.status === CampaignStatus.COMPLETED) {
        throw new NotFoundException('Campaign not found or already completed');
      }

      const creditsUsageType = {
        [MessageChannel.EMAIL]: CreditsUsageType.EMAIL,
        [MessageChannel.SMS]: CreditsUsageType.SMS,
        [MessageChannel.CALL]: CreditsUsageType.CALL,
      }

      await this.creditsUsageService.useCredits(account_uuid, {
        amount: campaign.cost.toNumber(),
        type: creditsUsageType[campaign.channel],
        context: CreditsUsageContext.CAMPAIGN,
      });

      setImmediate(async () => {
        try {
          await this.sendCampaignMessages(campaign);
        } catch (error) {
          console.error('Error sending campaign messages:', error);
        }
      });

      return campaign;

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async generateContent(account_uuid: string, query: GenerateCampaignContentQueryType) {

    try {

      await this.creditsUsageService.preCheckCredits(account_uuid, CreditsEstimationCosts.campaign);

      const response = await this.aiCampaignsService.generateCampaignContent(query);

      setImmediate(async () => {
        await this.creditsUsageService.useCredits(account_uuid, {
          amount: response.usage?.totalCost ?? 0,
          tokens: response.usage?.totalTokens ?? 0,
          type: CreditsUsageType.AI,
          context: CreditsUsageContext.CAMPAIGN,
        });
      });

      return response.response

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }


  private async sendCampaignMessages(campaign: Campaign & { account: Account, voice: Voices | null }): Promise<any> {

    try {

      const { uuid, account_uuid, channel, segment_type, filters } = campaign;

      const query: CustomerSegmentQueryType = {
        channel,
        segment_type,
        ...(filters as any),
      }

      const { segmentCustomers, segmentCount } = await this.getCustomersByFilters(account_uuid, query, true);

      const recipients = segmentCustomers.map(customer => customer.client);

      if (recipients.length === 0) {
        throw new BadRequestException('No recipients found');
      }

      const campaignData = {
        content: campaign.content,
        provider: campaign.account,
        recipients,
        subject: campaign.subject,
        campaign_uuid: uuid,
      }

      if (channel === MessageChannel.EMAIL) {
        await this.campaignMessageEmailService.sendBulkCampaignEmailMessages(campaignData);
      }

      if (channel === MessageChannel.SMS) {
        await this.campaignMessageSmsService.sendBulkCampaignSmsMessages(campaignData);
      }

      if (channel === MessageChannel.CALL) {

        const voice = await this.prisma.voices.findFirst({
          where: {
            account_uuid,
            uuid: campaign.voice_uuid,
          }
        });

        if (!voice) {
          throw new BadRequestException('Voice not found');
        }

        await this.campaignMessageCallService.sendBulkCampaignCallMessages({ ...campaignData, voice_id: voice.voice_id });

      }

      const updatedCampaign = await this.prisma.campaign.update({
        where: { uuid, account_uuid },
        data: {
          sent_count: segmentCount,
          delivered_count: segmentCount,
          status: CampaignStatus.COMPLETED,
          enabled: true,
        },
      });

      return updatedCampaign;

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }



  private async getCustomersByFilters(account_uuid: string, query: CustomerSegmentQueryType, includeClient: boolean = false): Promise<CustomerSegmentResponse> {

    const { channel, segment_type, months_ago, weeks_ago, bookings, total_amount, high_rating, low_rating } = query;

    const includeClientClause: any = includeClient ? { include: { client: true } } : {};

    const getBaseWhereClause = () => {
      const baseWhere: any = {
        provider_uuid: account_uuid,
      };

      if (channel === MessageChannel.EMAIL) {
        baseWhere.client = {
          email: {
            not: null,
          },
        };
      } else if (channel === MessageChannel.SMS || channel === MessageChannel.WHATSAPP) {
        baseWhere.client = {
          phone: {
            not: null,
          },
        };
      }

      return baseWhere;
    };

    const baseWhere = getBaseWhereClause();

    const total_customers = await this.prisma.customer.count({
      where: baseWhere,
    });

    let segmentCustomers = [];
    let segmentCount = 0;

    switch (segment_type) {
      case SegmentType.NEW_CUSTOMERS:
        const one_month_ago = DateTime.now().minus({ months: months_ago ?? 1 }).toJSDate();
        segmentCustomers = await this.prisma.customer.findMany({
          where: {
            ...baseWhere,
            created_at: { gte: one_month_ago },
          },
          ...includeClientClause,
        });
        segmentCount = segmentCustomers.length;
        break;

      case SegmentType.FREQUENT_CUSTOMERS:
        const repeatCustomers = await this.prisma.customer.findMany({
          where: {
            ...baseWhere,
            client: {
              ...baseWhere.client,
              client_bookings: {
                some: {
                  status: BookingStatus.COMPLETED,
                },
              },
            },
          },
          include: {
            client: {
              include: {
                _count: {
                  select: {
                    client_bookings: true,
                  },
                },
              },
            },
          },
        });
        segmentCustomers = repeatCustomers.filter(
          customer => customer.client?._count?.client_bookings > (bookings ?? 5)
        );
        segmentCount = segmentCustomers.length;
        break;

      case SegmentType.CHURN_RISK:
        const three_months_ago = DateTime.now().minus({ months: months_ago ?? 3 }).toJSDate();
        segmentCustomers = await this.prisma.customer.findMany({
          where: {
            ...baseWhere,
            client: {
              ...baseWhere.client,
              client_bookings: {
                none: {
                  created_at: { gte: three_months_ago },
                },
              },
            },
          },
          ...includeClientClause,
        });
        segmentCount = segmentCustomers.length;
        break;

      case SegmentType.TOP_SPENDERS:
        const highValueCustomers = await this.prisma.customer.findMany({
          where: baseWhere,
          include: {
            client: {
              include: {
                client_bookings: {
                  where: {
                    status: BookingStatus.COMPLETED,
                  },
                  select: {
                    price: true,
                  },
                },
              },
            },
          },
        });

        segmentCustomers = highValueCustomers.filter(customer => {
          const totalAmount = customer.client?.client_bookings?.reduce(
            (sum, booking) => sum + (booking.price ?? 0),
            0
          ) ?? 0;
          return totalAmount > (total_amount ?? 500);
        });
        segmentCount = segmentCustomers.length;
        break;

      case SegmentType.INACTIVE_CUSTOMERS:
        const six_months_ago = DateTime.now().minus({ months: months_ago ?? 6 }).toJSDate();
        segmentCustomers = await this.prisma.customer.findMany({
          where: {
            ...baseWhere,
            client: {
              ...baseWhere.client,
              client_bookings: {
                none: {
                  created_at: { gte: six_months_ago },
                },
              },
            },
          },
          ...includeClientClause,
        });
        segmentCount = segmentCustomers.length;
        break;

      case SegmentType.RECENT_CUSTOMERS:
        const two_weeks_ago = DateTime.now().minus({ weeks: weeks_ago ?? 2 }).toJSDate();
        segmentCustomers = await this.prisma.customer.findMany({
          where: {
            ...baseWhere,
            created_at: { gte: two_weeks_ago },
          },
          ...includeClientClause,
        });
        segmentCount = segmentCustomers.length;
        break;

      case SegmentType.VIP_CUSTOMERS:
        segmentCustomers = await this.prisma.customer.findMany({
          where: {
            ...baseWhere,
            tag: CustomerTag.VIP,
          },
          ...includeClientClause,
        });
        segmentCount = segmentCustomers.length;
        break;

      case SegmentType.HIGH_RATING:
        const customerAverageRatings = await this.ratingsService.getProviderAverageRatingsByCustomers(account_uuid);
        const allCustomers = await this.prisma.customer.findMany({
          where: baseWhere,
          ...includeClientClause,
        });

        segmentCustomers = allCustomers.filter(customer => {
          const averageRating = customerAverageRatings[customer.client_uuid];
          return averageRating !== undefined && averageRating >= (high_rating ?? 4);
        });
        segmentCount = segmentCustomers.length;
        break;

      case SegmentType.LOW_RATING:
        const customerLowRatings = await this.ratingsService.getProviderAverageRatingsByCustomers(account_uuid);
        const allCustomersLowAll = await this.prisma.customer.findMany({
          where: baseWhere,
          ...includeClientClause,
        });

        segmentCustomers = allCustomersLowAll.filter(customer => {
          const averageRating = customerLowRatings[customer.client_uuid];
          return averageRating !== undefined && averageRating <= (low_rating ?? 3);
        });
        segmentCount = segmentCustomers.length;
        break;

      case SegmentType.NO_RATING:
        const unratedCustomers = await this.prisma.customer.findMany({
          where: {
            provider_uuid: account_uuid,
            client: {
              client_ratings: {
                none: { provider_uuid: account_uuid },
              },
            },
          },
          ...includeClientClause,
        });
        segmentCount = unratedCustomers.length;
        break;

      case SegmentType.ALL:
      default:
        segmentCustomers = await this.prisma.customer.findMany({
          where: baseWhere,
          ...includeClientClause,
        });
        segmentCount = segmentCustomers.length;
        break;
    }

    const percentage = total_customers > 0 ? (segmentCount / total_customers) * 100 : 0;

    const cost = segmentCount * CreditsCosts[channel as MessageChannel];

    return {
      segmentCustomers,
      segmentCount,
      total_customers,
      percentage,
      cost,
    };
  }

}
