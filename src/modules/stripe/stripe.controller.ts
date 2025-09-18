import {
    Controller,
    Post,
    Get,
    UseGuards,
    Delete,
    Param,
} from '@nestjs/common';
import { StripeService } from './stripe.service';
import { JwtGuard } from '../../shared/guards/jwt.guard';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';


@Controller('stripe')
@UseGuards(JwtGuard)
export class StripeController {
    constructor(private readonly stripeService: StripeService) { }

    @Post('accounts')
    async createConnectAccount(
        @CurrentUser('account_uuid') account_uuid: string) {
        try {
            return await this.stripeService.createConnectAccount(account_uuid);
        } catch (error) {
            throw error;
        }
    }

    @Get('accounts/onboarding-link')
    async generateOnboardingLink(@CurrentUser('account_uuid') account_uuid: string) {
        try {
            return await this.stripeService.generateOnboardingLink(account_uuid);
        } catch (error) {
            throw error;
        }
    }

    @Get('accounts')
    async getConnectAccount(@CurrentUser('account_uuid') account_uuid: string) {
        try {
            return await this.stripeService.getConnectAccount(account_uuid);
        } catch (error) {
            throw error;
        }
    }

    @Get('accounts/login-link')
    async getAccountLoginLink(@CurrentUser('account_uuid') account_uuid: string) {
        try {
            return await this.stripeService.getAccountLoginLink(account_uuid);
        } catch (error) {
            throw error;
        }
    }

    @Delete('accounts')
    async deleteConnectAccount(@CurrentUser('account_uuid') account_uuid: string) {
        try {
            return await this.stripeService.deleteConnectAccount(account_uuid);
        } catch (error) {
            throw error;
        }
    }


    @Get('products')
    async listProducts(
        @CurrentUser('account_uuid') account_uuid: string) {
        try {
            return await this.stripeService.listProducts(account_uuid);
        } catch (error) {
            throw error;
        }
    }


    @Get('services/:service_uuid/prices')
    async listPrices(@CurrentUser('account_uuid') account_uuid: string, @Param('service_uuid') service_uuid: string) {
        try {
            return await this.stripeService.listPrices(account_uuid, service_uuid);
        } catch (error) {
            throw error;
        }
    }
}
