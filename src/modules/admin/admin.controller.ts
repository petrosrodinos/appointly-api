import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { AuthRoles } from '../auth/interfaces/auth.interface';
import { Roles } from '@/shared/decorators/roles.decorator';
import { RolesGuard } from '@/shared/guards/roles.guard';


@Controller('admin')
@UseGuards(JwtGuard, RolesGuard)
@Roles(AuthRoles.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) { }

  @Post('indexing/upsert-providers')
  updateProviderIndexing(@Query('account_uuid') account_uuid?: string) {
    return this.adminService.upsertProviderIndexing({ account_uuid });
  }

  @Delete('indexing/delete-provider/:account_uuid')
  deleteProviderIndexing(@Param('account_uuid') account_uuid: string) {
    return this.adminService.deleteProviderIndexing({ account_uuid });
  }
}
