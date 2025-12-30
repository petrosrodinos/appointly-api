import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateMessageTemplateDto } from './dto/create-message-template.dto';
import { UpdateMessageTemplateDto } from './dto/update-message-template.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { MessageTemplate } from 'generated/prisma';
import { MessageTemplatesQueryType } from './dto/message-templates-query.schema';

@Injectable()
export class MessageTemplatesService {
  constructor(private readonly prisma: PrismaService) { }

  async create(account_uuid: string, createMessageTemplateDto: CreateMessageTemplateDto): Promise<MessageTemplate> {

    try {

      createMessageTemplateDto.voice_uuid = createMessageTemplateDto.voice_uuid?.trim() ? createMessageTemplateDto.voice_uuid.trim() : null;

      const messageTemplate = await this.prisma.messageTemplate.create({
        data: {
          account_uuid,
          name: createMessageTemplateDto.name,
          channel: createMessageTemplateDto.channel,
          subject: createMessageTemplateDto.subject,
          content: createMessageTemplateDto.content,
          voice_uuid: createMessageTemplateDto.voice_uuid,
          metadata: createMessageTemplateDto.metadata,
        },
      });

      return messageTemplate;
    } catch (error) {
      throw new Error(`Failed to create message template: ${error.message}`);
    }
  }

  async findAll(account_uuid: string, query: MessageTemplatesQueryType): Promise<MessageTemplate[]> {
    try {
      const { channel, search, order_by, order_direction } = query;

      const where: any = { account_uuid };

      if (channel) {
        where.channel = channel;
      }

      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { subject: { contains: search, mode: 'insensitive' } },
          { content: { contains: search, mode: 'insensitive' } },
        ];
      }

      const orderBy = { [order_by]: order_direction };

      const messageTemplates = await this.prisma.messageTemplate.findMany({
        where,
        orderBy,
        include: {
          voice: true,
        },
      });

      return messageTemplates;
    } catch (error) {
      throw new Error(`Failed to fetch message templates: ${error.message}`);
    }
  }

  async findOne(uuid: string, account_uuid: string): Promise<MessageTemplate> {
    try {
      const messageTemplate = await this.prisma.messageTemplate.findFirst({
        where: { uuid, account_uuid },
        include: {
          voice: true,
        },
      });

      if (!messageTemplate) {
        throw new NotFoundException(`Message template with UUID ${uuid} not found`);
      }

      return messageTemplate;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Failed to fetch message template: ${error.message}`);
    }
  }

  async update(uuid: string, account_uuid: string, updateMessageTemplateDto: UpdateMessageTemplateDto): Promise<MessageTemplate> {
    try {
      const existingTemplate = await this.prisma.messageTemplate.findFirst({
        where: { uuid, account_uuid },
      });

      if (!existingTemplate) {
        throw new NotFoundException(`Message template with UUID ${uuid} not found`);
      }

      updateMessageTemplateDto.voice_uuid = updateMessageTemplateDto.voice_uuid?.trim() ? updateMessageTemplateDto.voice_uuid.trim() : null;

      const messageTemplate = await this.prisma.messageTemplate.update({
        where: { uuid },
        data: {
          name: updateMessageTemplateDto.name,
          channel: updateMessageTemplateDto.channel,
          subject: updateMessageTemplateDto.subject,
          content: updateMessageTemplateDto.content,
          voice_uuid: updateMessageTemplateDto.voice_uuid,
          metadata: updateMessageTemplateDto.metadata,
        },
      });

      return messageTemplate;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Failed to update message template: ${error.message}`);
    }
  }

  async remove(uuid: string, account_uuid: string): Promise<{ message: string }> {
    try {
      const existingTemplate = await this.prisma.messageTemplate.findFirst({
        where: { uuid, account_uuid },
      });

      if (!existingTemplate) {
        throw new NotFoundException(`Message template with UUID ${uuid} not found`);
      }

      await this.prisma.messageTemplate.delete({
        where: { uuid },
      });

      return { message: 'Message template deleted successfully' };

    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Failed to delete message template: ${error.message}`);
    }
  }

  async duplicate(uuid: string, account_uuid: string): Promise<MessageTemplate> {

    try {

      const existingTemplate = await this.prisma.messageTemplate.findFirst({
        where: { uuid, account_uuid },
      });

      if (!existingTemplate) {
        throw new NotFoundException(`Message template with UUID ${uuid} not found`);
      }

      const duplicatedTemplate = await this.prisma.messageTemplate.create({
        data: {
          account_uuid,
          name: `${existingTemplate.name} (Copy)`,
          channel: existingTemplate.channel,
          subject: existingTemplate.subject,
          content: existingTemplate.content,
          voice_uuid: existingTemplate.voice_uuid,
          metadata: existingTemplate.metadata,
        },
      });

      return duplicatedTemplate;

    } catch (error) {
      throw new Error(`Failed to duplicate message template: ${error.message}`);
    }
  }

}