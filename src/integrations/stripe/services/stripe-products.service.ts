import { Injectable, BadRequestException } from '@nestjs/common';
import Stripe from 'stripe';
import {
    StripeProduct,
    StripePrice,
    UpdateProductRequest,
    UpdatePriceRequest,
} from '../interfaces/stripe-products.interface';
import { StripeConfig } from '../stripe.config';
import { CreateServiceDto } from '@/modules/services/dto/create-service.dto';

@Injectable()
export class StripeProductsService {
    private stripe: Stripe;

    constructor(private stripeConfig: StripeConfig) {
        this.stripe = this.stripeConfig.getStripeClient();

    }

    async createProduct(
        stripe_account_id: string | undefined,
        account_uuid: string,
        service: CreateServiceDto,
    ): Promise<StripeProduct> {
        try {
            const product = await this.stripe.products.create({
                name: service.name,
                description: service.description,
                metadata: {
                    account_uuid,
                },
            },
                {
                    stripeAccount: stripe_account_id ?? undefined,
                }
            );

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
        stripe_account_id: string | undefined,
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
                    account_uuid,
                    service_name: service.name,
                },
            }, {
                stripeAccount: stripe_account_id ?? undefined,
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

    async updateProduct(product_id: string, stripe_account_id: string | undefined, product: UpdateProductRequest): Promise<void> {
        try {
            await this.stripe.products.update(product_id, {
                active: product.active,
                name: product.name,
                description: product.description,
                metadata: product.metadata,
            }, {
                stripeAccount: stripe_account_id ?? undefined,
            });
        } catch (error) {
            throw new BadRequestException(
                `Failed to update Stripe product: ${error.message}`,
            );
        }
    }

    async deleteProduct(product_id: string, stripe_account_id: string | undefined): Promise<void> {
        try {
            await this.stripe.products.del(product_id, {
                stripeAccount: stripe_account_id ?? undefined,
            });
        } catch (error) {
            throw new BadRequestException(
                `Failed to delete Stripe product: ${error.message}`,
            );
        }
    }

    async toggleProductAndPrice(product_id: string, price_id: string, active: boolean, stripe_account_id: string | undefined): Promise<void> {
        try {
            await this.stripe.prices.update(price_id, { active: active }, { stripeAccount: stripe_account_id ?? undefined });
            await this.stripe.products.update(product_id, { active: active }, { stripeAccount: stripe_account_id ?? undefined });
        } catch (error) {
            throw new BadRequestException(
                `Failed to disable Stripe product and price: ${error.message}`,
            );
        }
    }

    async changePrice(
        product_id: string,
        old_price_id: string,
        stripe_account_id: string | undefined,
        newAmount: number,
    ): Promise<string> {
        try {
            await this.stripe.prices.update(old_price_id, {
                active: false,
            }, { stripeAccount: stripe_account_id ?? undefined });

            const newPrice = await this.stripe.prices.create({
                product: product_id,
                unit_amount: newAmount * 100,
                currency: 'eur',
            }, { stripeAccount: stripe_account_id ?? undefined });

            return newPrice.id;
        } catch (error) {
            throw new BadRequestException(`Failed to change price: ${error.message}`);
        }
    }

    async updatePrice(price_id: string, stripe_account_id: string | undefined, price: UpdatePriceRequest): Promise<void> {
        try {
            await this.stripe.prices.update(price_id, {
                active: price.active,
                metadata: price.metadata,
            }, {
                stripeAccount: stripe_account_id ?? undefined,
            });
        } catch (error) {
            throw new BadRequestException(
                `Failed to update Stripe price: ${error.message}`,
            );
        }
    }

    async getProduct(product_id: string, stripe_account_id: string | undefined): Promise<StripeProduct> {
        try {
            const product = await this.stripe.products.retrieve(product_id, {
                stripeAccount: stripe_account_id ?? undefined,
            });

            return {
                id: product.id,
                name: product.name,
                description: product.description,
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

    async getPrice(price_id: string, stripe_account_id: string | undefined): Promise<StripePrice> {
        try {
            const price = await this.stripe.prices.retrieve(price_id, {
                stripeAccount: stripe_account_id ?? undefined,
            });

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

    async listProducts(stripe_account_id?: string | undefined): Promise<StripeProduct[]> {
        try {
            const products = await this.stripe.products.list({
                limit: 50,
            }, {
                stripeAccount: stripe_account_id ?? undefined,
            });

            return products.data
                .map((product) => ({
                    id: product.id,
                    name: product.name,
                    description: product.description,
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

    async listPrices(product_id: string, stripe_account_id?: string | undefined): Promise<StripePrice[]> {
        try {

            const prices = await this.stripe.prices.list({
                product: product_id,
                limit: 50,
            }, {
                stripeAccount: stripe_account_id ?? undefined,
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