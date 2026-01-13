import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, UseInterceptors, UploadedFile, UploadedFiles } from '@nestjs/common';
import { AccountService } from './account.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { Roles } from '@/shared/decorators/roles.decorator';
import { AuthRoles } from '../auth/interfaces/auth.interface';
import { ZodValidationPipe } from '@/shared/pipes/zod.validation.pipe';
import { AccountQuerySchema, AccountQueryType, } from './dto/account-query.schema';
import { memoryStorage } from 'multer';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { AccountType } from 'generated/prisma';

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

    query.account_type = AccountType.PROVIDER;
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

  @Get('analytics')
  @UseGuards(JwtGuard)
  getStatistics(@CurrentUser('account_uuid') account_uuid: string) {
    return this.accountService.getAnalytics(account_uuid);
  }

  @Get('onboarding-status')
  @UseGuards(JwtGuard)
  checkOnboardingStatus(@CurrentUser('account_uuid') account_uuid: string) {
    return this.accountService.checkOnboardingStatus(account_uuid);
  }

  @Get('seo/:uuid_or_slag')
  getSeo(@Param('uuid_or_slag') uuid_or_slag: string) {
    return this.accountService.getAccountSeo(uuid_or_slag);
  }



  @Get(':uuid')
  findOne(@Param('uuid') uuid: string) {
    return this.accountService.findOne(uuid);
  }

  @Patch()
  @UseGuards(JwtGuard)
  update(@CurrentUser('account_uuid') account_uuid: string, @Body() updateAccountDto: UpdateAccountDto) {
    return this.accountService.update(account_uuid, updateAccountDto);
  }

  @Get('providers/booking/:uuid_or_slag')
  findProviderForBooking(@Param('uuid_or_slag') uuid_or_slag: string) {
    return this.accountService.findProviderForBooking(uuid_or_slag);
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

  @Post('images')
  @UseGuards(JwtGuard)
  @UseInterceptors(FilesInterceptor('images', 10, {
    storage: memoryStorage(),
    fileFilter: (req, file, callback) => {
      if (!file.mimetype.match(/\/(jpg|jpeg|png)$/)) {
        return callback(new Error('Only image files are allowed!'), false);
      }
      callback(null, true);
    },
  }))
  uploadImages(
    @CurrentUser('account_uuid') account_uuid: string,
    @UploadedFiles() files: Express.Multer.File[]
  ) {
    return this.accountService.uploadImages(account_uuid, files);
  }


  @Delete('images/:image_uuid')
  @UseGuards(JwtGuard)
  deleteImage(@CurrentUser('account_uuid') account_uuid: string, @Param('image_uuid') image_uuid: string) {
    return this.accountService.deleteImage(account_uuid, image_uuid);
  }

  @Patch('images/reorder')
  @UseGuards(JwtGuard)
  reorderImages(@CurrentUser('account_uuid') account_uuid: string, @Body() images: { uuid: string, order: number }[]) {
    return this.accountService.reorderImages(account_uuid, images);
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
