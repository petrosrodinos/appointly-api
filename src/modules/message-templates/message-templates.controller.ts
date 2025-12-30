import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { MessageTemplatesService } from './message-templates.service';
import { CreateMessageTemplateDto } from './dto/create-message-template.dto';
import { UpdateMessageTemplateDto } from './dto/update-message-template.dto';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { ZodValidationPipe } from '@/shared/pipes/zod.validation.pipe';
import { MessageTemplatesQuerySchema, MessageTemplatesQueryType } from './dto/message-templates-query.schema';

@Controller('message-templates')
@UseGuards(JwtGuard)
export class MessageTemplatesController {
  constructor(private readonly messageTemplatesService: MessageTemplatesService) { }

  @Post()
  create(@CurrentUser('account_uuid') account_uuid: string, @Body() createMessageTemplateDto: CreateMessageTemplateDto) {
    return this.messageTemplatesService.create(account_uuid, createMessageTemplateDto);
  }

  @Get()
  findAll(
    @CurrentUser('account_uuid') account_uuid: string,
    @Query(new ZodValidationPipe(MessageTemplatesQuerySchema)) query: MessageTemplatesQueryType
  ) {
    return this.messageTemplatesService.findAll(account_uuid, query);
  }

  @Get(':uuid')
  findOne(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.messageTemplatesService.findOne(uuid, account_uuid);
  }

  @Patch(':uuid')
  update(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string, @Body() updateMessageTemplateDto: UpdateMessageTemplateDto) {
    return this.messageTemplatesService.update(uuid, account_uuid, updateMessageTemplateDto);
  }

  @Delete(':uuid')
  remove(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.messageTemplatesService.remove(uuid, account_uuid);
  }

  @Post(':uuid/duplicate')
  @UseGuards(JwtGuard)
  duplicate(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.messageTemplatesService.duplicate(uuid, account_uuid);
  }
}
