import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, UseInterceptors, UploadedFile } from '@nestjs/common';
import { AccountService } from './account.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { Roles } from '@/shared/decorators/roles.decorator';
import { AuthRoles } from '../auth/interfaces/auth.interface';
import { ZodValidationPipe } from '@/shared/pipes/zod.validation.pipe';
import { AccountQuerySchema, AccountQueryType } from './dto/account-query.schema';
import { memoryStorage } from 'multer';
import { FileInterceptor } from '@nestjs/platform-express';
import { AccountTypes } from './interfaces/account.interface';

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
  // @Roles(AuthRoles.ADMIN)
  findAll(@Query(new ZodValidationPipe(AccountQuerySchema)) query: AccountQueryType) {
    return this.accountService.findAll(query);
  }

  @Get('providers')
  findProviders(@Query(new ZodValidationPipe(AccountQuerySchema)) query: AccountQueryType) {

    query.account_type = AccountTypes.PROVIDER;
    query.active = true;
    query.archived = false;

    return this.accountService.findAll(query);
  }

  @Get('current')
  @UseGuards(JwtGuard)
  getCurrentAccount(@CurrentUser('account_uuid') account_uuid: string) {
    return this.accountService.findOne(account_uuid);
  }


  @Get('user')
  @UseGuards(JwtGuard)
  getUserAccounts(@CurrentUser('uuid') user_uuid: string, @Query(new ZodValidationPipe(AccountQuerySchema)) query: AccountQueryType) {
    return this.accountService.getUserAccounts(user_uuid, query);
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

  @Get('providers/:uuid_or_slag')
  findProvider(@Param('uuid_or_slag') uuid_or_slag: string) {
    return this.accountService.findProvider(uuid_or_slag);
  }


  @Patch('logo')
  @UseGuards(JwtGuard)
  @UseInterceptors(FileInterceptor('logo', {
    storage: memoryStorage(),
  }))
  addLogo(@CurrentUser('account_uuid') account_uuid: string, @UploadedFile() file: Express.Multer.File) {
    return this.accountService.addLogo(account_uuid, file);
  }

  @Patch('banner')
  @UseGuards(JwtGuard)
  @UseInterceptors(FileInterceptor('banner', {
    storage: memoryStorage(),
  }))
  addBanner(@CurrentUser('account_uuid') account_uuid: string, @UploadedFile() file: Express.Multer.File) {
    return this.accountService.addBanner(account_uuid, file);
  }


  @Delete('logo')
  @UseGuards(JwtGuard)
  removeLogo(@CurrentUser('account_uuid') account_uuid: string) {
    return this.accountService.removeLogo(account_uuid);
  }

  @Delete('banner')
  @UseGuards(JwtGuard)
  removeBanner(@CurrentUser('account_uuid') account_uuid: string) {
    return this.accountService.removeBanner(account_uuid);
  }

  @Patch(':uuid/archive')
  @UseGuards(JwtGuard)
  @Roles(AuthRoles.ADMIN)
  archive(@CurrentUser('uuid') user_uuid: string) {
    return this.accountService.archive(user_uuid);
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
