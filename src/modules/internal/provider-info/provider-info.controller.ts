import { Controller, Post, UseGuards } from '@nestjs/common';
import { ProviderInfoService } from '@/shared/services/provider-info/provider-info.service';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { RolesGuard } from '@/shared/guards/roles.guard';
import { Roles } from '@/shared/decorators/roles.decorator';
import { AuthRoles } from '@/modules/auth/interfaces/auth.interface';

@Controller('provider-info')
@UseGuards(JwtGuard, RolesGuard)
@Roles(AuthRoles.ADMIN)
export class ProviderInfoController {
  constructor(private readonly providerInfoService: ProviderInfoService) { }

  @Post('pinecone')
  async upsertProvidersInfo() {
    await this.providerInfoService.upsertProvidersInfo();
    return { message: 'Providers info upserted successfully' };
  }

}
