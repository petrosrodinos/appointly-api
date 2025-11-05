import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { Coupon } from 'generated/prisma';
import { StripeCouponsService } from '@/integrations/stripe/services/stripe-coupons.service';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/core/databases/prisma/prisma.service';


@Injectable()
export class CouponsService {

  constructor(
    private readonly prisma: PrismaService,
    private readonly stripeCouponsService: StripeCouponsService,
  ) { }

  async create(account_uuid: string, createCouponDto: CreateCouponDto): Promise<Coupon> {
    try {

      const services = await this.prisma.service.findMany({
        where: { account_uuid, uuid: { in: createCouponDto.services_uuids } },
        select: {
          uuid: true,
          stripe_product_id: true,
        },
      });

      if (!services || services.length === 0 || services.some(service => !service.stripe_product_id)) {
        throw new NotFoundException(`No services found for account`);
      }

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
          products: services.map(service => service.stripe_product_id),
        },
        metadata: {
          ...createCouponDto.metadata,
          account_uuid,
        },
      };

      const coupon = await this.stripeCouponsService.createCoupon(undefined, couponData);

      const createdCoupon = await this.prisma.coupon.create({
        data: {
          stripe_coupon_id: coupon.id,
          account_uuid: account_uuid,
          service_coupons: {
            create: services.map(service => ({
              service_uuid: service.uuid,
            })),
          },
        },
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

      return coupon;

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
          }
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
                },
              },
            }
          }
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


  async getServiceCoupons(account_uuid: string, service_uuid: string): Promise<Coupon[]> {
    try {
      const coupons = await this.prisma.coupon.findMany({
        where: { account_uuid, service_coupons: { some: { service_uuid } } },
      });

      const stripeCoupons = await this.stripeCouponsService.listCoupons(undefined);

      const mappedCoupons = coupons.map(coupon => ({
        ...coupon,
        stripe_coupon: stripeCoupons.find(stripeCoupon => stripeCoupon.id === coupon.stripe_coupon_id),
      }));

      return mappedCoupons;
    } catch (error) {
      throw new BadRequestException(`Failed to get service coupons: ${error.message}`);
    }
  }
}
