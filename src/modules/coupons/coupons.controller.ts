import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { CouponsService } from './coupons.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { CreatePromotionCodeDto } from './dto/create-promotion-code.dto';
import { UpdatePromotionCodeDto } from './dto/update-promotion-code.dto';

@Controller('coupons')
@UseGuards(JwtGuard)
export class CouponsController {
  constructor(private readonly couponsService: CouponsService) { }

  @Post()
  create(@CurrentUser('account_uuid') account_uuid: string, @Body() createCouponDto: CreateCouponDto) {
    return this.couponsService.create(account_uuid, createCouponDto);
  }

  @Get()
  findAll(@CurrentUser('account_uuid') account_uuid: string) {
    return this.couponsService.findAll(account_uuid);
  }

  @Patch(':coupon_uuid')
  update(@CurrentUser('account_uuid') account_uuid: string, @Param('coupon_uuid') coupon_uuid: string, @Body() updateCouponDto: UpdateCouponDto) {
    return this.couponsService.update(account_uuid, coupon_uuid, updateCouponDto);
  }

  @Delete(':coupon_uuid')
  remove(@CurrentUser('account_uuid') account_uuid: string, @Param('coupon_uuid') coupon_uuid: string) {
    return this.couponsService.delete(account_uuid, coupon_uuid);
  }

  @Get('service/:service_uuid')
  getServiceCoupons(@CurrentUser('account_uuid') account_uuid: string, @Param('service_uuid') service_uuid: string) {
    return this.couponsService.getServiceCoupons(account_uuid, service_uuid);
  }

  @Post(':coupon_uuid/promotion-codes')
  createPromotionCode(@CurrentUser('account_uuid') account_uuid: string, @Param('coupon_uuid') coupon_uuid: string, @Body() createPromotionCodeDto: CreatePromotionCodeDto) {
    return this.couponsService.createPromotionCode(account_uuid, coupon_uuid, createPromotionCodeDto);
  }

  @Patch('promotion-codes/:promotion_code_uuid')
  updatePromotionCode(@CurrentUser('account_uuid') account_uuid: string, @Param('promotion_code_uuid') promotion_code_uuid: string, @Body() updatePromotionCodeDto: UpdatePromotionCodeDto) {
    return this.couponsService.updatePromotionCode(account_uuid, promotion_code_uuid, updatePromotionCodeDto);
  }

  @Get('promotion-codes')
  getPromotionCodes(@CurrentUser('account_uuid') account_uuid: string) {
    console.log(account_uuid);
    return this.couponsService.getPromotionCodes(account_uuid);
  }

  @Get('promotion-codes/:promotion_code_uuid')
  getPromotionCode(@CurrentUser('account_uuid') account_uuid: string, @Param('promotion_code_uuid') promotion_code_uuid: string) {
    return this.couponsService.getPromotionCode(account_uuid, promotion_code_uuid);
  }

  @Get(':coupon_uuid')
  findOne(@CurrentUser('account_uuid') account_uuid: string, @Param('coupon_uuid') coupon_uuid: string) {
    return this.couponsService.findOne(account_uuid, coupon_uuid);
  }


  @Delete('promotion-codes/:promotion_code_uuid')
  deletePromotionCode(@CurrentUser('account_uuid') account_uuid: string, @Param('promotion_code_uuid') promotion_code_uuid: string) {
    return this.couponsService.deletePromotionCode(account_uuid, promotion_code_uuid);
  }
}
