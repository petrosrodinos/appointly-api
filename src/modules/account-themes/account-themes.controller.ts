import { Controller, Post, Body, UseGuards, Get, Param, Delete } from '@nestjs/common';
import { AccountThemesService } from './account-themes.service';
import { CreateAccountThemeDto } from './dto/create-account-theme.dto';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { JwtGuard } from '@/shared/guards/jwt.guard';

@Controller('account-themes')
export class AccountThemesController {
  constructor(private readonly accountThemesService: AccountThemesService) { }

  @Post()
  @UseGuards(JwtGuard)
  upsert(@CurrentUser('account_uuid') account_uuid: string, @Body() createAccountThemeDto: CreateAccountThemeDto) {
    return this.accountThemesService.upsert(account_uuid, createAccountThemeDto);
  }

  @Get()
  @UseGuards(JwtGuard)
  get(@CurrentUser('account_uuid') account_uuid: string) {
    return this.accountThemesService.get(account_uuid);
  }

  @Get('providers/:uuid_or_slug')
  getProviderTheme(@Param('uuid_or_slug') uuid_or_slug: string) {
    return this.accountThemesService.get(uuid_or_slug);
  }

  @Delete()
  @UseGuards(JwtGuard)
  delete(@CurrentUser('account_uuid') account_uuid: string) {
    return this.accountThemesService.delete(account_uuid);
  }

}
