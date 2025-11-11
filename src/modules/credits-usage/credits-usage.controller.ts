import { Controller, Get, Post, Body, UseGuards, Query } from '@nestjs/common';
import { CreditsUsageService } from './credits-usage.service';
import { AddCreditsDto, CreditsUsageDto } from './dto/create-credits-usage.dto';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { CreditsUsageQuerySchema, CreditsUsageQueryType } from './dto/credits-query.dto';
import { ZodValidationPipe } from '@/shared/pipes/zod.validation.pipe';
import { Roles } from '@/shared/decorators/roles.decorator';
import { AuthRoles } from '../auth/interfaces/auth.interface';
import { RolesGuard } from '@/shared/guards/roles.guard';
@Controller('credits-usage')
export class CreditsUsageController {
  constructor(private readonly creditsUsageService: CreditsUsageService) { }

  @Post('credits')
  @UseGuards(JwtGuard)
  addCredits(@CurrentUser('account_uuid') account_uuid: string, @Body() addCreditsDto: AddCreditsDto) {
    return this.creditsUsageService.addCredits(account_uuid, addCreditsDto);
  }

  @Get('credits')
  @UseGuards(JwtGuard)
  getCreditsUsage(@CurrentUser('account_uuid') account_uuid: string) {
    return this.creditsUsageService.getCredits(account_uuid);
  }

  @Get()
  @UseGuards(JwtGuard)
  findAll(@CurrentUser('account_uuid') account_uuid: string, @Query(new ZodValidationPipe(CreditsUsageQuerySchema)) query: CreditsUsageQueryType) {
    return this.creditsUsageService.findAll(account_uuid, query);
  }

  @Post()
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(AuthRoles.ADMIN)
  useCredits(@CurrentUser('account_uuid') account_uuid: string, @Body() useCreditsDto: CreditsUsageDto) {
    return this.creditsUsageService.useCredits(account_uuid, useCreditsDto);
  }

  @Get('estimate')
  @UseGuards(JwtGuard)
  estimateCredits(@Query('amount') amount: number) {
    return this.creditsUsageService.estimateCredits(amount);
  }
}
