import { Controller, Delete, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ProviderInfoService } from '@/shared/services/provider-info/provider-info.service';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { RolesGuard } from '@/shared/guards/roles.guard';
import { Roles } from '@/shared/decorators/roles.decorator';
import { AuthRoles } from '@/modules/auth/interfaces/auth.interface';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';

@Controller('provider-info')
@UseGuards(JwtGuard, RolesGuard)
@Roles(AuthRoles.ADMIN)
export class ProviderInfoController {
  constructor(private readonly providerInfoService: ProviderInfoService) { }

  @Post('pinecone')
  async upsertProviderInfo(@Query('account_uuid') account_uuid?: string) {
    await this.providerInfoService.upsertProvidersInfo(account_uuid);
    return { message: `${account_uuid} provider info upserted successfully` };
  }


  @Delete('pinecone')
  async removeProviderInfo(@CurrentUser('account_uuid') account_uuid: string) {
    await this.providerInfoService.removeProviderInfo(account_uuid);
    return { message: `${account_uuid} provider info removed successfully` };
  }

}
