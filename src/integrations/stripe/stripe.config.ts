import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';


@Injectable()
export class StripeConfig {
    private stripeClient: any;
    private readonly logger = new Logger(StripeConfig.name);

    constructor(private readonly configService: ConfigService) {
        this.initStripe();
    }

    private initStripe() {
        try {
            const secretKey = this.configService.get<string>('STRIPE_SECRET_KEY');

            if (!secretKey) {
                throw new Error('Stripe secret key is required');
            }

            this.stripeClient = new Stripe(secretKey, {
                apiVersion: '2025-08-27.basil',
            });

            this.logger.debug('Stripe initialized');
        } catch (error) {
            this.logger.error('Stripe not initialized');
        }

    }

    getStripeClient(): Stripe {
        return this.stripeClient;
    }

}