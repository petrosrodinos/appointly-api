import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AddCreditsDto, CreditsUsageDto } from './dto/create-credits-usage.dto';
import { StripeCustomersService } from '@/integrations/stripe/services/stripe-customers.service';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { CreditsUsageContext, CreditsUsageType } from 'generated/prisma';
import { CreditsUsageQueryType } from './dto/credits-query.dto';
import { ErrorCodes } from '@/shared/config/error-codes';
import { CreditsCosts, CreditsEstimationCosts } from '@/shared/config/credits';
import { estimateWordsFromPrice } from '@/integrations/ai/utils/ai-cost';
@Injectable()
export class CreditsUsageService {

  constructor(
    private readonly prisma: PrismaService,
    private readonly stripeCustomersService: StripeCustomersService,
  ) { }

  async addCredits(account_uuid: string, addCreditsDto: AddCreditsDto) {

    try {

      const { amount } = addCreditsDto;

      if (amount < 2.5) {
        throw new BadRequestException('Minimum amount is 2.5');
      }

      const account = await this.prisma.account.findUnique({
        where: { uuid: account_uuid },
        select: { stripe_customer_id: true, stripe_payment_method_id: true },
      });

      if (!account || !account.stripe_customer_id || !account.stripe_payment_method_id) {
        throw new NotFoundException('Payment method not found, please add a default payment method');
      }

      const paymentIntent = await this.stripeCustomersService.createPaymentIntent({
        account_uuid: account_uuid,
        amount: amount,
        customer_id: account.stripe_customer_id,
        description: `Purchased ${amount} credits for account ${account_uuid}`,
      });

      return paymentIntent;
    } catch (error) {
      console.log(error);
      if (error.code === 'authentication_required') {
        const clientSecret = error.raw.payment_intent.client_secret;

        return { requiresAuth: true, clientSecret };
      }
      throw new BadRequestException(error?.message ?? 'Failed to add credits');
    }

  }

  async getCredits(account_uuid: string) {

    try {

      const account = await this.prisma.account.findUnique({
        where: { uuid: account_uuid },
        select: { credits: true, stripe_customer_id: true },
      });

      const paymentMethods = await this.stripeCustomersService.getPaymentMethods(account.stripe_customer_id);

      return {
        amount: parseFloat(account.credits.toString()),
        has_payment_methods: paymentMethods.length > 0,
      }

    } catch (error) {
      throw new BadRequestException('Failed to get credits');
    }

  }

  async useCredits(account_uuid: string, creditsUsageDto: CreditsUsageDto) {

    const { amount, type, tokens, context } = creditsUsageDto;

    try {

      await this.preCheckCredits(account_uuid, amount);

      await this.prisma.account.update({
        where: { uuid: account_uuid },
        data: { credits: { decrement: amount } },
      });

      const creditsUsage = await this.prisma.creditsUsage.create({
        data: {
          account_uuid: account_uuid,
          amount: amount,
          type: type ?? CreditsUsageType.AI,
          context: context ?? CreditsUsageContext.OTHER,
          tokens: tokens ?? 0,
        },
      });

      return creditsUsage;

    } catch (error) {
      throw new BadRequestException(error.message);
    }

  }

  async findAll(account_uuid: string, query: CreditsUsageQueryType) {
    try {

      const { page, limit, type, order_by, order_direction } = query;

      const where: any = {
        account_uuid: account_uuid,
      }

      if (type) {
        where.type = type;
      }

      const [creditsUsage, total] = await Promise.all([
        this.prisma.creditsUsage.findMany({
          where,
          orderBy: { [order_by]: order_direction },
          skip: (page - 1) * limit,
          take: limit,
        }),
        this.prisma.creditsUsage.count({ where }),
      ]);

      const total_pages = Math.ceil(total / limit);
      const has_next = page < total_pages;
      const has_prev = page > 1;

      return {
        data: creditsUsage,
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
      throw new BadRequestException('Failed to get credits usage');
    }
  }


  async preCheckCredits(account_uuid: string, amount: number) {

    try {

      const account = await this.prisma.account.findUnique({
        where: { uuid: account_uuid },
        select: { credits: true },
      });

      if (!account) {
        throw new NotFoundException('Account not found');
      }

      if (account.credits.lessThan(amount)) {
        throw new BadRequestException(ErrorCodes.CreditsUsage.INSUFFICIENT_CREDITS);
      }

      return true;

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async estimateCredits(amount: number) {
    try {

      if (!amount) {
        throw new BadRequestException('Amount is required');
      }

      const smsCount = amount / CreditsCosts.SMS;
      const emailCount = amount / CreditsCosts.EMAIL;
      const wordsCount = estimateWordsFromPrice(amount);
      const callCount = Math.floor(amount / CreditsCosts.CALL);
      const netAmount = amount - (amount * CreditsCosts.CreditsPurchaseFee);

      return {
        smsCount,
        emailCount,
        wordsCount,
        callCount,
        netAmount,
      }

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
