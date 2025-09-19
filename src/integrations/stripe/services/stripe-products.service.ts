import { Injectable, BadRequestException } from '@nestjs/common';
import Stripe from 'stripe';
import {
    StripeProduct,
    StripePrice,
} from '../interfaces/stripe-products.interface';
import { StripeConfig } from '../stripe.config';
import { CreateServiceDto } from '@/modules/services/dto/create-service.dto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class StripeProductsService {
    private stripe: Stripe;
    private appUrl: string;

    constructor(private stripeConfig: StripeConfig, private configService: ConfigService) {
        this.stripe = this.stripeConfig.getStripeClient();
        this.appUrl = this.configService.get<string>('APP_URL');

    }

    async createProduct(
        stripe_account_id: string,
        account_uuid: string,
        service: CreateServiceDto,
    ): Promise<StripeProduct> {
        try {
            const product = await this.stripe.products.create({
                name: service.name,
                description: service.description,
                metadata: {
                    stripe_account_id,
                    account_uuid,
                },
            }, {
                stripeAccount: stripe_account_id,
            });

            return {
                id: product.id,
                name: product.name,
                description: product.description || undefined,
                active: product.active,
                created: product.created,
                metadata: product.metadata,
            };

        } catch (error) {
            throw new BadRequestException(
                `Failed to create Stripe product: ${error.message}`,
            );
        }
    }

    async createPrice(
        stripe_account_id: string,
        stripe_product_id: string,
        account_uuid: string,
        service: CreateServiceDto,
    ): Promise<StripePrice> {
        try {

            const price = await this.stripe.prices.create({
                product: stripe_product_id,
                unit_amount: service.price * 100,
                currency: 'eur',
                metadata: {
                    stripe_account_id,
                    account_uuid,
                    service_name: service.name,
                },
            }, {
                stripeAccount: stripe_account_id,
            });

            return {
                id: price.id,
                product_id: price.product as string,
                unit_amount: (price.unit_amount / 100) || 0,
                currency: price.currency,
                active: price.active,
                type: price.type as 'one_time' | 'recurring',
                created: price.created,
                metadata: price.metadata,
            };
        } catch (error) {
            throw new BadRequestException(
                `Failed to create Stripe price: ${error.message}`,
            );
        }
    }


    async getProduct(product_id: string): Promise<StripeProduct> {
        try {
            const product = await this.stripe.products.retrieve(product_id);

            return {
                id: product.id,
                name: product.name,
                description: product.description || undefined,
                active: product.active,
                created: product.created,
                metadata: product.metadata,
            };
        } catch (error) {
            throw new BadRequestException(
                `Failed to retrieve Stripe product: ${error.message}`,
            );
        }
    }

    async getPrice(price_id: string): Promise<StripePrice> {
        try {
            const price = await this.stripe.prices.retrieve(price_id);

            return {
                id: price.id,
                product_id: price.product as string,
                unit_amount: price.unit_amount || 0,
                currency: price.currency,
                active: price.active,
                type: price.type as 'one_time' | 'recurring',
                created: price.created,
                metadata: price.metadata,
            };
        } catch (error) {
            throw new BadRequestException(
                `Failed to retrieve Stripe price: ${error.message}`,
            );
        }
    }

    async listProducts(stripe_account_id?: string): Promise<StripeProduct[]> {
        try {
            const products = await this.stripe.products.list({
                limit: 50,
            }, {
                stripeAccount: stripe_account_id,
            });

            return products.data
                .map((product) => ({
                    id: product.id,
                    name: product.name,
                    description: product.description || undefined,
                    active: product.active,
                    created: product.created,
                    metadata: product.metadata,
                }));
        } catch (error) {
            throw new BadRequestException(
                `Failed to list Stripe products: ${error.message}`,
            );
        }
    }

    async listPrices(product_id: string, stripe_account_id?: string): Promise<StripePrice[]> {
        try {

            const prices = await this.stripe.prices.list({
                product: product_id,
                limit: 50,
            }, {
                stripeAccount: stripe_account_id,
            });

            return prices.data.map((price) => ({
                id: price.id,
                product_id: price.product as string,
                unit_amount: (price.unit_amount / 100) || 0,
                currency: price.currency,
                active: price.active,
                type: price.type as 'one_time' | 'recurring',
                created: price.created,
                metadata: price.metadata,
            }));
        } catch (error) {
            throw new BadRequestException(
                `Failed to list Stripe prices: ${error.message}`,
            );
        }
    }
}