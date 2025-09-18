import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { StripeIntegrationService } from '@/integrations/stripe/services/stripe-accounts..service';
import { PrismaService } from '@/core/databases/prisma/prisma.service';

@Injectable()
export class StripeService {
    constructor(
        private readonly stripeIntegrationService: StripeIntegrationService,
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

            const stripeAccount = await this.stripeIntegrationService.createConnectAccount(
                account,
            );

            await this.prisma.account.update({
                where: { uuid: account_uuid },
                data: {
                    stripe_account_id: stripeAccount.account_id,
                },
            });

            const onboardingLink = await this.stripeIntegrationService.generateOnboardingLink(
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

            return await this.stripeIntegrationService.generateOnboardingLink(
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

            if (!account || !account.stripe_account_id) {
                throw new NotFoundException('Account not found');
            }

            return await this.stripeIntegrationService.getConnectAccount(account.stripe_account_id);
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

            const loginLink = await this.stripeIntegrationService.getAccountLoginLink(account.stripe_account_id);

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

            await this.stripeIntegrationService.deleteConnectAccount(account.stripe_account_id);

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

}
