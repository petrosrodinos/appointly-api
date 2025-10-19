import {
    Controller,
    Post,
    Get,
    UseGuards,
    Delete,
    Param,
    Headers,
    Req,
} from '@nestjs/common';
import { StripeService } from './stripe.service';
import { JwtGuard } from '../../shared/guards/jwt.guard';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';


@Controller('stripe')
export class StripeController {
    constructor(private readonly stripeService: StripeService) { }

    @Post('accounts')
    @UseGuards(JwtGuard)
    async createConnectAccount(
        @CurrentUser('account_uuid') account_uuid: string) {
        try {
            return await this.stripeService.createConnectAccount(account_uuid);
        } catch (error) {
            throw error;
        }
    }

    @Get('accounts/onboarding-link')
    @UseGuards(JwtGuard)
    async generateOnboardingLink(@CurrentUser('account_uuid') account_uuid: string) {
        try {
            return await this.stripeService.generateOnboardingLink(account_uuid);
        } catch (error) {
            throw error;
        }
    }

    @Get('accounts')
    @UseGuards(JwtGuard)
    async getConnectAccount(@CurrentUser('account_uuid') account_uuid: string) {
        try {
            return await this.stripeService.getConnectAccount(account_uuid);
        } catch (error) {
            throw error;
        }
    }

    @Get('accounts/login-link')
    @UseGuards(JwtGuard)
    async getAccountLoginLink(@CurrentUser('account_uuid') account_uuid: string) {
        try {
            return await this.stripeService.getAccountLoginLink(account_uuid);
        } catch (error) {
            throw error;
        }
    }

    @Delete('accounts')
    @UseGuards(JwtGuard)
    async deleteConnectAccount(@CurrentUser('account_uuid') account_uuid: string) {
        try {
            return await this.stripeService.deleteConnectAccount(account_uuid);
        } catch (error) {
            throw error;
        }
    }


    @Get('products')
    @UseGuards(JwtGuard)
    async listProducts(
        @CurrentUser('account_uuid') account_uuid: string) {
        try {
            return await this.stripeService.listProducts(account_uuid);
        } catch (error) {
            throw error;
        }
    }


    @Get('services/:service_uuid/prices')
    @UseGuards(JwtGuard)
    async listPrices(@CurrentUser('account_uuid') account_uuid: string, @Param('service_uuid') service_uuid: string) {
        try {
            return await this.stripeService.listPrices(account_uuid, service_uuid);
        } catch (error) {
            throw error;
        }
    }


    @Post('webhooks')
    async webhook(@Req() req: any, @Headers('stripe-signature') signature: string) {
        const rawBody = req.body as Buffer;
        return this.stripeService.webhook(rawBody, signature);
    }
}
