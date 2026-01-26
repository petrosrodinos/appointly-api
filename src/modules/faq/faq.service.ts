import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateFaqDto } from './dto/create-faq.dto';
import { UpdateFaqDto } from './dto/update-faq.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { FaqQueryType } from './dto/faq-query.schema';
import { AiFaqService } from '@/shared/services/ai/services/faq.service';
import { CreditsUsageService } from '../credits-usage/credits-usage.service';
import { CreditsEstimationCosts } from '@/shared/config/credits';
import { CreditsUsageContext, CreditsUsageType } from 'generated/prisma';

@Injectable()
export class FaqService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly aiFaqService: AiFaqService,
    private readonly creditsUsageService: CreditsUsageService) { }

  async create(account_uuid: string, createFaqDto: CreateFaqDto) {
    try {
      const faq = await this.prisma.faq.create({
        data: {
          account_uuid,
          question: createFaqDto.question,
          answer: createFaqDto.answer,
        },
      });

      return faq;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async createFromHelperDocument(account_uuid: string, helper_document_uuid: string) {

    try {
      const helperDocument = await this.prisma.helperDocument.findFirst({
        where: {
          uuid: helper_document_uuid,
          account_uuid,
        },
      });

      if (!helperDocument) {
        throw new NotFoundException('Helper document not found');
      }

      await this.creditsUsageService.preCheckCredits(account_uuid, CreditsEstimationCosts.ratings);

      const generatedFaqs = await this.aiFaqService.generateFaqs(helperDocument.raw_text);

      const faqItems = Array.isArray(generatedFaqs?.response) ? generatedFaqs.response : [];

      const faqs = await this.prisma.faq.createMany({
        data: faqItems.map((faq: any) => ({
          account_uuid,
          question: faq.question,
          answer: faq.answer,
        })),
      });

      setImmediate(async () => {
        await this.creditsUsageService.useCredits(account_uuid, {
          amount: generatedFaqs.usage?.totalCost ?? 0,
          tokens: generatedFaqs.usage?.totalTokens ?? 0,
          type: CreditsUsageType.AI,
          context: CreditsUsageContext.FAQ,
        });
      });

      return faqs;
    } catch (error) {
      throw new BadRequestException(error.message);
    }

  }

  async findAll(query: FaqQueryType) {
    try {
      const { account_uuid, page, limit, search, order_by, order_direction } = query;
      const skip = (page - 1) * limit;

      if (!account_uuid) {
        throw new BadRequestException('Account UUID is required');
      }

      const where: any = {
        account_uuid,
      };

      if (search) {
        where.OR = [
          { question: { contains: search, mode: 'insensitive' } },
          { answer: { contains: search, mode: 'insensitive' } },
        ];
      }

      let orderBy: any;
      if (order_by === 'created_at') {
        orderBy = {
          created_at: order_direction,
        };
      } else if (order_by === 'updated_at') {
        orderBy = {
          updated_at: order_direction,
        };
      } else if (order_by === 'order') {
        orderBy = {
          order: order_direction,
        };
      } else {
        orderBy = {
          order: 'asc',
        };
      }

      const [faqs, total] = await Promise.all([
        this.prisma.faq.findMany({
          where,
          skip,
          take: limit,
          orderBy,
        }),
        this.prisma.faq.count({ where }),
      ]);

      const total_pages = Math.ceil(total / limit);
      const has_next = page < total_pages;
      const has_prev = page > 1;

      return {
        data: faqs,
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
    try {
      const faq = await this.prisma.faq.findFirst({
        where: {
          uuid,
          account_uuid,
        },
      });

      if (!faq) {
        throw new NotFoundException('FAQ not found');
      }

      return faq;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  async update(uuid: string, account_uuid: string, updateFaqDto: UpdateFaqDto) {
    try {
      const existingFaq = await this.prisma.faq.findFirst({
        where: {
          uuid,
          account_uuid,
        },
      });

      if (!existingFaq) {
        throw new NotFoundException('FAQ not found');
      }

      const faq = await this.prisma.faq.update({
        where: { uuid },
        data: {
          ...updateFaqDto,
        },
      });

      return faq;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  async remove(uuid: string, account_uuid: string) {
    try {
      const existingFaq = await this.prisma.faq.findFirst({
        where: {
          uuid,
          account_uuid,
        },
      });

      if (!existingFaq) {
        throw new NotFoundException('FAQ not found');
      }

      await this.prisma.faq.delete({
        where: { uuid },
      });

      return { message: 'FAQ deleted successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  async removeAll(account_uuid: string) {
    try {
      await this.prisma.faq.deleteMany({
        where: { account_uuid },
      });
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
