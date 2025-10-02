import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { StripeAccountsService } from '@/integrations/stripe/services/stripe-accounts..service';
import { StripeProductsService } from '@/integrations/stripe/services/stripe-products.service';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import {
    StripeProduct,
    StripePrice,
} from '@/integrations/stripe/interfaces/stripe-products.interface';
import { StripePaymentsWebhooksService } from '@/integrations/stripe/services/stripe-payments-webhooks.service';
import { StripePaymentsService } from '@/integrations/stripe/services/stripe-payments.service';

@Injectable()
export class StripeService {
    constructor(
        private readonly stripeAccountsService: StripeAccountsService,
        private readonly stripeProductsService: StripeProductsService,
        private readonly stripePaymentsWebhooksService: StripePaymentsWebhooksService,
        private readonly stripePaymentsService: StripePaymentsService,
        private readonly prisma: PrismaService,
    ) { }

    async createConnectAccount(account_uuid: string) {
        try {

            const account = await this.prisma.account.findUnique({
                where: { uuid: account_uuid },
            });

            if (account.stripe_account_id) {
                throw new BadRequestException('Account already has a stripe account');
            }

            const stripeAccount = await this.stripeAccountsService.createConnectAccount(
                account,
            );

            await this.prisma.account.update({
                where: { uuid: account_uuid },
                data: {
                    stripe_account_id: stripeAccount.account_id,
                },
            });

            const onboardingLink = await this.stripeAccountsService.generateOnboardingLink(
                stripeAccount.account_id,
            );

            return {
                onboarding_link: onboardingLink,
                stripeAccount: stripeAccount,
            };


        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }

    async generateOnboardingLink(account_uuid: string) {
        try {

            const account = await this.prisma.account.findUnique({
                where: { uuid: account_uuid },
            });

            if (!account || !account.stripe_account_id) {
                throw new NotFoundException('Account not found');
            }

            return await this.stripeAccountsService.generateOnboardingLink(
                account.stripe_account_id,
            );

        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }

    async getConnectAccount(account_uuid: string) {
        try {

            const account = await this.prisma.account.findUnique({
                where: { uuid: account_uuid },
            });

            if (!account) {
                throw new NotFoundException('Account not found');
            }

            if (!account.stripe_account_id) {
                return null;
            }

            return await this.stripeAccountsService.getConnectAccount(account.stripe_account_id);
        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }

    async getAccountLoginLink(account_uuid: string) {
        try {
            const account = await this.prisma.account.findUnique({
                where: { uuid: account_uuid },
            });

            if (!account || !account.stripe_account_id) {
                throw new NotFoundException('Account not found');
            }

            const loginLink = await this.stripeAccountsService.getAccountLoginLink(account.stripe_account_id);

            return {
                url: loginLink,
            }

        } catch (error) {
            throw new BadRequestException(error.message);
        }

    }

    async deleteConnectAccount(account_uuid: string) {
        try {
            const account = await this.prisma.account.findUnique({
                where: { uuid: account_uuid },
            });

            if (!account || !account.stripe_account_id) {
                throw new NotFoundException('Account not found');
            }

            await this.stripeAccountsService.deleteConnectAccount(account.stripe_account_id);

            await this.prisma.account.update({
                where: { uuid: account_uuid },
                data: {
                    stripe_account_id: null,
                },
            });

            return {
                message: 'Stripe Connect account deleted successfully',
            };
        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }




    async listProducts(account_uuid: string): Promise<StripeProduct[]> {
        try {
            const account = await this.prisma.account.findUnique({
                where: { uuid: account_uuid },
            });

            if (!account || !account.stripe_account_id) {
                throw new NotFoundException('Account or Stripe account not found');
            }

            return await this.stripeProductsService.listProducts(
                account.stripe_account_id,
            );
        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }

    async listPrices(account_uuid: string, service_uuid: string): Promise<StripePrice[]> {
        try {

            const service = await this.prisma.service.findUnique({
                where: { uuid: service_uuid, account_uuid },
                include: {
                    account: true,
                },
            });

            if (!service || !service.stripe_product_id) {
                throw new NotFoundException('Service not found');
            }

            return await this.stripeProductsService.listPrices(service.stripe_product_id, service.account.stripe_account_id);
        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }

    async webhook(body: any, signature: string) {
        try {
            return await this.stripePaymentsWebhooksService.handleStripeWebhook(body, signature);
        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }

}
