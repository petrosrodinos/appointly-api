import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateAccountThemeDto } from './dto/create-account-theme.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';

@Injectable()
export class AccountThemesService {
  constructor(private readonly prisma: PrismaService) { }

  async upsert(account_uuid: string, createAccountThemeDto: CreateAccountThemeDto) {

    try {

      const accountTheme = await this.prisma.accountTheme.upsert({
        where: { account_uuid },
        update: createAccountThemeDto,
        create: { ...createAccountThemeDto, account_uuid }
      });

      return accountTheme;
    } catch (error) {
      throw new BadRequestException('Failed to upsert account theme');
    }
  }

  async get(account_uuid: string) {

    try {
      const accountTheme = await this.prisma.accountTheme.findFirst({
        where: { account_uuid }
      });

      if (!accountTheme) {
        throw new NotFoundException('Account theme not found');
      }

      return accountTheme;

    } catch (error) {
      throw new BadRequestException('Failed to get current account theme');
    }


  }


}
