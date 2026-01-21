import { Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ProviderAnalyticsService } from './provider-analytics.service';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { AuthRoles } from '../auth/interfaces/auth.interface';
import { Roles } from '@/shared/decorators/roles.decorator';
import { RolesGuard } from '@/shared/guards/roles.guard';
import { ProviderAnalyticsQuery, ProviderAnalyticsQuerySchema } from './dto/provider-analytics-query.schema';
import { ZodValidationPipe } from '@/shared/pipes/zod.validation.pipe';

@Controller('provider-analytics')
@UseGuards(JwtGuard)
export class ProviderAnalyticsController {
  constructor(private readonly providerAnalyticsService: ProviderAnalyticsService) { }

  @Post()
  @UseGuards(RolesGuard)
  @Roles(AuthRoles.ADMIN)
  updateProviderAnalytics(@Query(new ZodValidationPipe(ProviderAnalyticsQuerySchema)) query: ProviderAnalyticsQuery) {
    return this.providerAnalyticsService.updateProviderAnalytics(query);
  }

  @Get()
  findOne(@CurrentUser('account_uuid') account_uuid: string) {
    return this.providerAnalyticsService.findOne(account_uuid);
  }


}
