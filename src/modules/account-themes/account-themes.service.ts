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

  async get(uuid_or_slug: string) {

    try {

      const OR = [
        { uuid: uuid_or_slug },
        { slug: uuid_or_slug }
      ]

      const account = await this.prisma.account.findFirst({
        where: { OR },
        include: {
          account_theme: true,
        }
      });

      if (!account?.account_theme) {
        throw new NotFoundException('Account theme not found');
      }

      return account.account_theme;

    } catch (error) {
      throw new BadRequestException('Failed to get current account theme');
    }


  }

  async delete(account_uuid: string) {
    try {
      await this.prisma.accountTheme.delete({ where: { account_uuid } });
    } catch (error) {
      throw new BadRequestException('Account theme is already resetted');
    }
  }

}
