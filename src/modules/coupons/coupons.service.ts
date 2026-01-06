import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { Coupon, PaymentType, PromotionCode, CouponDuration } from 'generated/prisma';
import { StripeCouponsService } from '@/integrations/stripe/services/stripe-coupons.service';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { CreatePromotionCodeDto } from './dto/create-promotion-code.dto';
import { UpdatePromotionCodeDto } from './dto/update-promotion-code.dto';
import { ValidatePromotionCodeType } from './dto/validate-promotion-code.schema';
import { DateTime } from 'luxon';


@Injectable()
export class CouponsService {

  constructor(
    private readonly prisma: PrismaService,
    private readonly stripeCouponsService: StripeCouponsService,
  ) { }


  async create(account_uuid: string, createCouponDto: CreateCouponDto): Promise<Coupon> {
    try {

      const services_uuid_query = createCouponDto?.services_uuids?.length ? { uuid: { in: createCouponDto.services_uuids } } : {};

      const services = await this.prisma.service.findMany({
        where: {
          account_uuid,
          ...services_uuid_query
        },
        select: {
          uuid: true,
          stripe_product_id: true,
        },
      });

      if (!services?.length) {
        throw new NotFoundException(`No services found for account`);
      }

      let coupon_id: string | null = null;

      const onlinePaymentServicesProductIds = services.filter(service => !!service.stripe_product_id).map(service => service.stripe_product_id);

      if (onlinePaymentServicesProductIds?.length) {
        const couponData = {
          name: createCouponDto.name,
          amount_off: createCouponDto.amount_off,
          percent_off: createCouponDto.percent_off,
          currency: createCouponDto.currency,
          duration: createCouponDto.duration,
          duration_in_months: createCouponDto.duration_in_months,
          max_redemptions: createCouponDto.max_redemptions,
          redeem_by: createCouponDto.redeem_by,
          applies_to: {
            products: onlinePaymentServicesProductIds,
          },
          metadata: {
            ...createCouponDto.metadata,
            account_uuid,
          },
        };

        const coupon = await this.stripeCouponsService.createCoupon(undefined, couponData);

        coupon_id = coupon.id;
      }

      const couponDataToCreate = {
        stripe_coupon_id: coupon_id,
        account_uuid: account_uuid,
        name: createCouponDto.name,
        duration: createCouponDto.duration.toUpperCase() as any,
        ...(createCouponDto.amount_off != null && { amount_off: createCouponDto.amount_off }),
        ...(createCouponDto.percent_off != null && { percent_off: createCouponDto.percent_off }),
        ...(createCouponDto.currency != null && { currency: createCouponDto.currency }),
        ...(createCouponDto.duration_in_months != null && { duration_in_months: createCouponDto.duration_in_months }),
        ...(createCouponDto.max_redemptions != null && { max_redemptions: createCouponDto.max_redemptions }),
        ...(createCouponDto.redeem_by != null && { redeem_by: createCouponDto.redeem_by }),
        ...(createCouponDto.metadata != null && { metadata: createCouponDto.metadata }),
        service_coupons: {
          create: services.map(service => ({
            account_uuid: account_uuid,
            service_uuid: service.uuid,
          })),
        },
      };

      const createdCoupon = await this.prisma.coupon.create({
        data: couponDataToCreate,
      });

      return createdCoupon;

    } catch (error) {
      throw new BadRequestException(`Failed to create coupon: ${error.message}`);
    }
  }

  async update(account_uuid: string, coupon_uuid: string, updateCouponDto: UpdateCouponDto): Promise<Coupon> {
    try {

      const coupon = await this.prisma.coupon.findUnique({
        where: { account_uuid, uuid: coupon_uuid },
      });

      if (!coupon) {
        throw new NotFoundException(`Coupon not found`);
      }

      await this.stripeCouponsService.updateCoupon(coupon.stripe_coupon_id, undefined, updateCouponDto);

      const updatedCoupon = await this.prisma.coupon.update({
        where: { account_uuid, uuid: coupon_uuid },
        data: {
          name: updateCouponDto.name,
          metadata: updateCouponDto.metadata,
        },
      });

      return updatedCoupon;

    } catch (error) {
      throw new BadRequestException(`Failed to update coupon: ${error.message}`);
    }
  }


  async findAll(account_uuid: string): Promise<Coupon[]> {
    try {
      const coupons = await this.prisma.coupon.findMany({
        where: { account_uuid },
        include: {
          service_coupons: {
            include: {
              service: {
                select: {
                  uuid: true,
                  name: true,
                  price: true,
                },
              },
            }
          },
          promotion_codes: true
        },
      });

      const stripeCoupons = await this.stripeCouponsService.listCoupons(undefined);

      const mappedCoupons = coupons.map(coupon => ({
        ...coupon,
        stripe_coupon: stripeCoupons.find(stripeCoupon => stripeCoupon.id === coupon.stripe_coupon_id),
      }));


      return mappedCoupons;
    } catch (error) {
      throw new BadRequestException(`Failed to get coupons: ${error.message}`);
    }
  }

  async findOne(account_uuid: string, coupon_uuid: string): Promise<any> {
    try {
      const coupon = await this.prisma.coupon.findUnique({
        where: { account_uuid, uuid: coupon_uuid },
        include: {
          service_coupons: {
            include: {
              service: {
                select: {
                  uuid: true,
                  name: true,
                  price: true,
                },
              },
            }
          },
          promotion_codes: true
        },
      });

      if (!coupon) {
        throw new NotFoundException(`Coupon not found`);
      }

      const stripeCoupon = await this.stripeCouponsService.getCoupon(coupon.stripe_coupon_id, undefined);

      return {
        ...coupon,
        stripe_coupon: stripeCoupon,
      };
    } catch (error) {
      throw new BadRequestException(`Failed to get coupon: ${error.message}`);
    }
  }

  async delete(account_uuid: string, coupon_uuid: string): Promise<any> {
    try {
      const coupon = await this.prisma.coupon.findUnique({
        where: { account_uuid, uuid: coupon_uuid },
      });

      if (!coupon) {
        throw new NotFoundException(`Coupon not found`);
      }

      await this.prisma.coupon.delete({
        where: { account_uuid, uuid: coupon_uuid },
      });

      await this.stripeCouponsService.deleteCoupon(coupon.stripe_coupon_id, undefined);

      return { message: 'Coupon deleted successfully' };

    } catch (error) {
      throw new BadRequestException(`Failed to delete coupon: ${error.message}`);
    }
  }


  async getServicePromotionCodes(account_uuid: string, service_uuid: string) {
    try {
      const coupons = await this.prisma.coupon.findMany({
        where: { account_uuid, service_coupons: { some: { service_uuid } } },
      });

      const promotionCodes = await this.prisma.promotionCode.findMany({
        where: { coupon_uuid: { in: coupons.map(coupon => coupon.uuid) } },
      });

      const stripePromotionCodes = await this.stripeCouponsService.getPromotionCodes(undefined);

      const mappedPromotionCodes = promotionCodes.map(promotionCode => ({
        ...promotionCode,
        stripe_promotion_code: stripePromotionCodes.find(stripePromotionCode => stripePromotionCode.id === promotionCode.stripe_promotion_code_id),
      }));

      return mappedPromotionCodes;

    } catch (error) {
      throw new BadRequestException(`Failed to get service coupons: ${error.message}`);
    }
  }

  async createPromotionCode(account_uuid: string, coupon_uuid: string, createPromotionCodeDto: CreatePromotionCodeDto): Promise<PromotionCode> {

    try {

      const coupon = await this.prisma.coupon.findUnique({
        where: { account_uuid, uuid: coupon_uuid },
      });

      if (!coupon) {
        throw new NotFoundException(`Coupon not found`);
      }

      let promotionCode_id: string | null = null;

      if (coupon.stripe_coupon_id) {

        const promotionCodeData = {
          coupon_id: coupon.stripe_coupon_id,
          code: createPromotionCodeDto.code,
          max_redemptions: createPromotionCodeDto.max_redemptions || null,
          expires_at: createPromotionCodeDto.expires_at || null,
          restrictions: {
            first_time_transaction: createPromotionCodeDto?.first_time_transaction ?? false,
            minimum_amount: createPromotionCodeDto?.minimum_amount ?? 0,
            minimum_amount_currency: createPromotionCodeDto?.minimum_amount_currency ?? 'eur',
          },
          metadata: {
            ...createPromotionCodeDto.metadata,
            account_uuid,
          }
        };

        const promotionCode = await this.stripeCouponsService.createPromotionCode(undefined, promotionCodeData);

        promotionCode_id = promotionCode.id;

      }

      const createdPromotionCode = await this.prisma.promotionCode.create({
        data: {
          account_uuid: account_uuid,
          coupon_uuid: coupon.uuid,
          stripe_promotion_code_id: promotionCode_id,
          code: createPromotionCodeDto.code,
          active: true,
          first_time_transaction: createPromotionCodeDto.first_time_transaction || false,
          minimum_amount: createPromotionCodeDto.minimum_amount || null,
          minimum_amount_currency: createPromotionCodeDto.minimum_amount_currency || 'eur',
          max_redemptions: createPromotionCodeDto.max_redemptions || null,
          expires_at: createPromotionCodeDto.expires_at || null,
          metadata: createPromotionCodeDto.metadata,
        },
      });

      return createdPromotionCode;

    } catch (error) {
      throw new BadRequestException(`Failed to create promotion code: ${error.message}`);
    }

  }

  async updatePromotionCode(account_uuid: string, promotion_code_uuid: string, updatePromotionCodeDto: UpdatePromotionCodeDto) {
    try {

      const promotionCode = await this.prisma.promotionCode.findUnique({
        where: { uuid: promotion_code_uuid, account_uuid },
      });

      if (!promotionCode) {
        throw new NotFoundException(`Promotion code not found`);
      }


      // const stripePromotionCode = await this.stripeCouponsService.getPromotionCode(promotionCode.stripe_promotion_code_id, undefined);

      // if (!stripePromotionCode) {
      //   throw new NotFoundException(`Promotion code not found`);
      // }

      const restrictions = {
        // first_time_transaction: updatePromotionCodeDto?.restrictions?.first_time_transaction ?? stripePromotionCode.restrictions?.first_time_transaction,
        // minimum_amount: updatePromotionCodeDto?.restrictions?.minimum_amount ?? stripePromotionCode.restrictions?.minimum_amount,
        // minimum_amount_currency: updatePromotionCodeDto?.restrictions?.minimum_amount_currency ?? stripePromotionCode.restrictions?.minimum_amount_currency,
      };

      const promotionCodeData = {
        active: updatePromotionCodeDto.active,
        metadata: updatePromotionCodeDto.metadata,
        restrictions: restrictions
      };

      await this.stripeCouponsService.updatePromotionCode(promotionCode.stripe_promotion_code_id, promotionCodeData, undefined);

      const updatedPromotionCode = await this.prisma.promotionCode.update({
        where: { uuid: promotion_code_uuid },
        data: {
          active: updatePromotionCodeDto.active,
          metadata: updatePromotionCodeDto.metadata,
        },
      });

      return updatedPromotionCode;

    } catch (error) {
      throw new BadRequestException(`Failed to create promotion code: ${error.message}`);
    }

  }


  async getPromotionCode(account_uuid: string, promotion_code_uuid: string) {
    try {
      const promotionCode = await this.prisma.promotionCode.findUnique({
        where: { uuid: promotion_code_uuid, account_uuid },
      });

      if (!promotionCode) {
        throw new NotFoundException(`Promotion code not found`);
      }


      const stripePromotionCode = await this.stripeCouponsService.getPromotionCode(promotionCode.stripe_promotion_code_id, undefined);

      return {
        ...promotionCode,
        stripe_promotion_code: stripePromotionCode,
      };
    }
    catch (error) {
      throw new BadRequestException(`Failed to get promotion code: ${error.message}`);
    }
  }

  async getPromotionCodes(account_uuid: string) {
    try {


      const promotionCodes = await this.prisma.promotionCode.findMany({
        where: { account_uuid },
      });

      const stripePromotionCodes = await this.stripeCouponsService.getPromotionCodes(undefined);

      const accountPromotionCodes = promotionCodes.map(promotionCode => ({
        ...promotionCode,
        stripe_promotion_code: stripePromotionCodes.find(stripePromotionCode => stripePromotionCode.id === promotionCode.stripe_promotion_code_id),
      }));

      return accountPromotionCodes;

    }
    catch (error) {
      throw new BadRequestException(`Failed to get promotion codes: ${error.message}`);
    }
  }

  async deletePromotionCode(account_uuid: string, promotion_code_uuid: string) {
    try {

      const promotionCode = await this.prisma.promotionCode.findUnique({
        where: { uuid: promotion_code_uuid, account_uuid },
      });

      if (!promotionCode) {
        throw new NotFoundException(`Promotion code not found`);
      }


      await this.stripeCouponsService.deactivatePromotionCode(promotionCode.stripe_promotion_code_id, undefined);

      await this.prisma.promotionCode.delete({
        where: { uuid: promotion_code_uuid },
      });

      return { message: 'Promotion code deleted successfully' };

    }
    catch (error) {
      throw new BadRequestException(`Failed to delete promotion code: ${error.message}`);
    }
  }

  async validatePromotionCode(validatePromotionCodeDto: ValidatePromotionCodeType) {
    try {

      const { service_uuid, code } = validatePromotionCodeDto;

      const service = await this.prisma.service.findUnique({
        where: { uuid: service_uuid },
        include: {
          account: {
            select: {
              timezone: true,
            },
          },
          service_coupons: {
            include: {
              coupon: {
                include: {
                  promotion_codes: {
                    where: {
                      code: code,
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (!service) {
        throw new NotFoundException('Service not found');
      }

      const serviceCoupon = service.service_coupons.find(sc =>
        sc.coupon.promotion_codes.some(pc => pc.code === code)
      );

      if (!serviceCoupon) {
        throw new NotFoundException('Promotion code not found for this service');
      }

      const promotionCode = serviceCoupon.coupon.promotion_codes.find(
        pc => pc.code === code
      );

      if (!promotionCode) {
        throw new NotFoundException('Promotion code not found');
      }

      if (!promotionCode.active) {
        throw new BadRequestException('Promotion code is not active');
      }

      const coupon = serviceCoupon.coupon;
      const accountTimezone = service.account?.timezone || 'UTC';
      const currentTimeInAccountTz = DateTime.now().setZone(accountTimezone);
      const currentTimestamp = currentTimeInAccountTz.toUnixInteger();

      const maxRedemptions = promotionCode.max_redemptions ?? coupon.max_redemptions;
      if (maxRedemptions != null) {
        const timesRedeemed = promotionCode.max_redemptions != null
          ? promotionCode.times_redeemed
          : coupon.times_redeemed;

        if (timesRedeemed >= maxRedemptions) {
          throw new BadRequestException('Promotion code has reached maximum redemptions');
        }
      }

      const expirationDate = promotionCode.expires_at ?? coupon.redeem_by;
      if (expirationDate && expirationDate < currentTimestamp) {
        throw new BadRequestException('Promotion code has expired');
      }

      if (coupon.duration === CouponDuration.ONCE) {
        if (coupon.times_redeemed > 0) {
          throw new BadRequestException('Coupon has already been used and can only be used once');
        }
      }

      if (promotionCode.minimum_amount != null) {
        if (service.price < promotionCode.minimum_amount) {
          throw new BadRequestException(`Minimum amount of ${promotionCode.minimum_amount} is required`);
        }
      }

      let finalPrice = service.price;
      let discountAmount = 0;
      let discountType: 'amount' | 'percent' | null = null;

      if (coupon.amount_off != null) {
        discountAmount = coupon.amount_off;
        finalPrice = Math.max(0, service.price - discountAmount);
        discountType = 'amount';
      } else if (coupon.percent_off != null) {
        discountAmount = Math.round((service.price * coupon.percent_off) / 100);
        finalPrice = Math.max(0, service.price - discountAmount);
        discountType = 'percent';
      }

      return {
        valid: true,
        original_price: service.price,
        discount_amount: discountAmount,
        discount_type: discountType,
        final_price: finalPrice,
      };

    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Failed to validate promotion code: ${error.message}`);
    }
  }

}
