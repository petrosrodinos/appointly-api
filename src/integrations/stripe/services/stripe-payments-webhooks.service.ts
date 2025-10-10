import { BadRequestException, Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { StripeConfig } from '../stripe.config';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { PaymentIntentWithCharges } from '../interfaces/stripe-webhooks.interface';
import { BookingStatus, PaymentStatus } from 'generated/prisma';
import { StripePaymentsService } from './stripe-payments.service';
import { BookingEmailUtils } from '@/integrations/notifications/mail/utils/booking-email.utils';
import { BookingEmailService } from '@/integrations/notifications/mail/services/booking-email.service';


@Injectable()
export class StripePaymentsWebhooksService {
    private stripe: Stripe;
    private webhookSecret: string;
    private relativeEvents: Set<string>;

    constructor(
        private stripeConfig: StripeConfig,
        private configService: ConfigService,
        private prisma: PrismaService,
        private stripePaymentsService: StripePaymentsService,
        private bookingEmailService: BookingEmailService,
    ) {
        this.stripe = this.stripeConfig.getStripeClient();
        this.webhookSecret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET');
        this.relativeEvents = this.stripeConfig.getRelativeEvents();
    }


    async handleStripeWebhook(body: any, signature: string) {

        let event: Stripe.Event;

        try {
            event = this.stripe.webhooks.constructEvent(body, signature, this.webhookSecret);
        } catch (err: any) {
            throw new BadRequestException(`Webhook Error: ${err.message}`);
        }

        if (!this.relativeEvents.has(event.type) || !event) {
            return;
        }

        try {

            switch (event.type) {

                case "checkout.session.completed": {
                    const session = event.data.object as Stripe.Checkout.Session;

                    const bookingUuid = session.metadata?.booking_uuid;
                    if (!bookingUuid) {
                        return;
                    }

                    if (session.mode !== "payment") return;

                    const paymentIntent = (await this.stripe.paymentIntents.retrieve(
                        session.payment_intent as string,
                        { expand: ["charges"] },
                    )) as unknown as PaymentIntentWithCharges;

                    const charge = paymentIntent.charges?.data?.[0];

                    await this.prisma.payment.updateMany({
                        where: { stripe_session_id: session.id, status: { not: PaymentStatus.SUCCEEDED } },
                        data: {
                            stripe_payment_intent: paymentIntent.id,
                            stripe_charge_id: paymentIntent?.latest_charge as string | null,
                            stripe_transfer_id: charge?.transfer as string | null,
                            platform_fee_amount: (charge.application_fee_amount / 100) || null,
                            status:
                                paymentIntent.status === "succeeded"
                                    ? PaymentStatus.SUCCEEDED
                                    : PaymentStatus.FAILED,
                            payout_amount: paymentIntent.amount_received / 100,
                        },
                    });

                    if (paymentIntent.status === "succeeded") {
                        await this.prisma.booking.update({
                            where: { uuid: bookingUuid, status: { not: BookingStatus.CONFIRMED } },
                            data: { status: BookingStatus.CONFIRMED },
                        });
                    }

                    break;
                }


                case "payment_intent.succeeded": {
                    const pi = event.data.object as PaymentIntentWithCharges;

                    let charge = (pi?.charges?.data ?? [])[0];

                    if (!charge && pi.latest_charge) {
                        charge = await this.stripe.charges.retrieve(pi.latest_charge as string);
                    }

                    if (!charge) {
                        return;
                    }

                    const { fee } = await this.stripePaymentsService.getStripeFee(
                        charge?.balance_transaction as string
                    );

                    await this.prisma.payment.updateMany({
                        where: { stripe_payment_intent: pi.id, status: { not: PaymentStatus.SUCCEEDED } },
                        data: {
                            stripe_charge_id: charge.id,
                            stripe_transfer_id: charge?.transfer as string | null,
                            status: PaymentStatus.SUCCEEDED,
                            stripe_fee_amount: fee,
                            payout_amount: pi.amount_received / 100,
                            platform_fee_amount: (charge.application_fee_amount / 100) || null,
                        },
                    });

                    const bookingUuid = pi.metadata?.booking_uuid;
                    if (bookingUuid) {
                        await this.prisma.booking.update({
                            where: { uuid: bookingUuid, status: { not: BookingStatus.CONFIRMED } },
                            data: { status: BookingStatus.CONFIRMED },
                        });
                    }
                    break;
                }

                case "charge.succeeded": {
                    const charge = event.data.object as Stripe.Charge;

                    if (!charge.payment_intent) return;

                    const { fee } = await this.stripePaymentsService.getStripeFee(
                        charge.balance_transaction as string
                    );

                    await this.prisma.payment.updateMany({
                        where: { stripe_payment_intent: charge.payment_intent as string, status: { not: PaymentStatus.SUCCEEDED } },
                        data: {
                            stripe_charge_id: charge.id,
                            stripe_transfer_id: charge?.transfer as string | null,
                            status: PaymentStatus.SUCCEEDED,
                            stripe_fee_amount: fee,
                            platform_fee_amount: charge.application_fee_amount / 100,
                            payout_amount: charge.amount_captured / 100,
                        },
                    });

                    const bookingUuid = charge.metadata?.booking_uuid;
                    if (bookingUuid) {

                        const booking = await this.prisma.booking.update({
                            where: { uuid: bookingUuid, status: { not: BookingStatus.CONFIRMED } },
                            data: { status: BookingStatus.CONFIRMED },
                            include: {
                                service: true,
                                provider: true,
                                client: true,
                            },
                        });

                        try {

                            const bookingData = BookingEmailUtils.buildBookingConfirmationData(
                                booking,
                                booking.service,
                                booking.provider,
                                booking.client,
                            );

                            await this.bookingEmailService.sendClientBookingConfirmation(
                                bookingData,
                                booking.client.email,
                                `Booking Created - ${booking.service.name}`
                            );

                            await this.bookingEmailService.sendProviderBookingCreation(
                                bookingData,
                                booking.provider.email,
                                `Booking Created - ${booking.service.name}`
                            );

                        } catch (emailError) {
                            console.error('Failed to send booking creation email:', emailError);
                        }
                    }

                    break;
                }

                case "charge.refunded": {
                    const charge = event.data.object as Stripe.Charge;
                    await this.prisma.payment.updateMany({
                        where: { stripe_charge_id: charge.id },
                        data: { status: PaymentStatus.REFUNDED },
                    });
                    break;
                }

                case "payment_intent.payment_failed": {
                    const pi = event.data.object as Stripe.PaymentIntent;
                    await this.prisma.payment.updateMany({
                        where: { stripe_payment_intent: pi.id },
                        data: { status: PaymentStatus.FAILED },
                    });
                    break;
                }

                default:
                    break;
            }
        } catch (err) {
            console.error("Stripe webhook error:", err);
            throw err;
        }
    }


}