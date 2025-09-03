import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { AccountService } from './account.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { Roles } from '@/shared/decorators/roles.decorator';
import { AuthRoles } from '../auth/interfaces/auth.interface';
import { ZodValidationPipe } from '@/shared/pipes/zod.validation.pipe';
import { AccountQuerySchema, AccountQueryType } from './dto/account-query.schema';

@Controller('accounts')
export class AccountController {
  constructor(private readonly accountService: AccountService) { }

  @Post()
  @UseGuards(JwtGuard)
  create(@CurrentUser('uuid') user_uuid: string, @Body() createAccountDto: CreateAccountDto) {
    return this.accountService.create(user_uuid, createAccountDto);
  }

  @Get()
  @UseGuards(JwtGuard)
  findAll(@Query(new ZodValidationPipe(AccountQuerySchema)) query: AccountQueryType) {
    return this.accountService.findAll(query);
  }

  @Get('user')
  @UseGuards(JwtGuard)
  findByUserUuid(@CurrentUser('uuid') user_uuid: string, @Query(new ZodValidationPipe(AccountQuerySchema)) query: AccountQueryType) {
    return this.accountService.findByUserUuid(user_uuid, query);
  }

  @Get(':uuid')
  findOne(@Param('uuid') uuid: string) {
    return this.accountService.findOne(uuid);
  }

  @Patch(':uuid')
  @UseGuards(JwtGuard)
  update(@Param('uuid') uuid: string, @CurrentUser('uuid') user_uuid: string, @Body() updateAccountDto: UpdateAccountDto) {
    return this.accountService.update(uuid, user_uuid, updateAccountDto);
  }

  @Patch(':uuid/archive')
  @UseGuards(JwtGuard)
  @Roles(AuthRoles.ADMIN)
  archive(@Param('uuid') uuid: string) {
    return this.accountService.archive(uuid);
  }

  @Patch(':uuid/verify')
  @UseGuards(JwtGuard)
  @Roles(AuthRoles.ADMIN)
  verify(@Param('uuid') uuid: string) {
    return this.accountService.verify(uuid);
  }

  @Delete(':uuid')
  @UseGuards(JwtGuard)
  @Roles(AuthRoles.ADMIN)
  remove(@Param('uuid') uuid: string) {
    return this.accountService.remove(uuid);
  }
}
