import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/shared/pipes/zod.validation.pipe';
import { PaymentQuerySchema, PaymentQueryType } from './dto/payment-query.dto';

@Controller('payments')
@UseGuards(JwtGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) { }

  @Post()
  create(@Body() createPaymentDto: CreatePaymentDto, @CurrentUser('account_uuid') account_uuid: string) {
    return this.paymentsService.create(createPaymentDto, account_uuid);
  }

  @Get()
  findAll(@Query(new ZodValidationPipe(PaymentQuerySchema)) query: PaymentQueryType, @CurrentUser('account_uuid') account_uuid: string) {
    return this.paymentsService.findAll(account_uuid, query);
  }

  @Post('refund/:uuid')
  refund(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.paymentsService.refundPayment(uuid, account_uuid);
  }

  @Get(':uuid')
  findOne(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.paymentsService.findOne(uuid, account_uuid);
  }

  @Patch(':uuid')
  update(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string, @Body() updatePaymentDto: UpdatePaymentDto) {
    return this.paymentsService.update(uuid, account_uuid, updatePaymentDto);
  }

  @Delete(':uuid')
  remove(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.paymentsService.remove(uuid, account_uuid);
  }
}
