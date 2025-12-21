import { Controller, Delete, Post, Query, UseGuards } from '@nestjs/common';
import { ProviderIndexingService } from '@/shared/services/provider-indexing/provider-indexing.service';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { RolesGuard } from '@/shared/guards/roles.guard';
import { Roles } from '@/shared/decorators/roles.decorator';
import { AuthRoles } from '@/modules/auth/interfaces/auth.interface';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';

@Controller('provider-indexing')
@UseGuards(JwtGuard, RolesGuard)
@Roles(AuthRoles.ADMIN)
export class ProviderInfoController {
  constructor(private readonly providerInfoService: ProviderIndexingService) { }

  @Post('pinecone')
  async upsertProviderInfo(@Query('account_uuid') account_uuid?: string) {
    await this.providerInfoService.upsertProvidersInfo(account_uuid);
    return { message: `${account_uuid} provider info upserted successfully` };
  }


  @Delete('pinecone')
  async removeProviderInfo(@CurrentUser('account_uuid') account_uuid: string) {
    await this.providerInfoService.removeProviderIndexing(account_uuid);
    return { message: `${account_uuid} provider info removed successfully` };
  }

}
