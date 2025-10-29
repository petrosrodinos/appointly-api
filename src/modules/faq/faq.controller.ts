import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { FaqService } from './faq.service';
import { CreateFaqDto } from './dto/create-faq.dto';
import { UpdateFaqDto } from './dto/update-faq.dto';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/shared/pipes/zod.validation.pipe';
import { FaqQuerySchema, FaqQueryType } from './dto/faq-query.schema';

@Controller('faq')
export class FaqController {
  constructor(private readonly faqService: FaqService) { }

  @Post()
  @UseGuards(JwtGuard)
  create(
    @CurrentUser('account_uuid') account_uuid: string,
    @Body() createFaqDto: CreateFaqDto
  ) {
    try {
      return this.faqService.create(account_uuid, createFaqDto);
    } catch (error) {
      throw error;
    }
  }

  @Post('helper-document/:helper_document_uuid')
  @UseGuards(JwtGuard)
  createFromHelperDocument(
    @CurrentUser('account_uuid') account_uuid: string,
    @Param('helper_document_uuid') helper_document_uuid: string
  ) {
    try {
      return this.faqService.createFromHelperDocument(account_uuid, helper_document_uuid);
    } catch (error) {
      throw error;
    }
  }

  @Get()
  @UseGuards(JwtGuard)
  findAll(
    @CurrentUser('account_uuid') account_uuid: string,
    @Query(new ZodValidationPipe(FaqQuerySchema)) query: FaqQueryType
  ) {
    try {
      return this.faqService.findAll(account_uuid, query);
    } catch (error) {
      throw error;
    }
  }

  @Get(':uuid')
  @UseGuards(JwtGuard)
  findOne(
    @Param('uuid') uuid: string,
    @CurrentUser('account_uuid') account_uuid: string
  ) {
    try {
      return this.faqService.findOne(uuid, account_uuid);
    } catch (error) {
      throw error;
    }
  }

  @Patch(':uuid')
  @UseGuards(JwtGuard)
  update(
    @Param('uuid') uuid: string,
    @CurrentUser('account_uuid') account_uuid: string,
    @Body() updateFaqDto: UpdateFaqDto
  ) {
    try {
      return this.faqService.update(uuid, account_uuid, updateFaqDto);
    } catch (error) {
      throw error;
    }
  }

  @Delete(':uuid')
  @UseGuards(JwtGuard)
  remove(
    @Param('uuid') uuid: string,
    @CurrentUser('account_uuid') account_uuid: string
  ) {
    try {
      return this.faqService.remove(uuid, account_uuid);
    } catch (error) {
      throw error;
    }
  }

  @Delete()
  @UseGuards(JwtGuard)
  removeAll(
    @CurrentUser('account_uuid') account_uuid: string
  ) {
    try {
      return this.faqService.removeAll(account_uuid);
    } catch (error) {
      throw error;
    }
  }
}
