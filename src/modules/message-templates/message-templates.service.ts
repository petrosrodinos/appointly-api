import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateMessageTemplateDto } from './dto/create-message-template.dto';
import { UpdateMessageTemplateDto } from './dto/update-message-template.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { MessageTemplate } from 'generated/prisma';

@Injectable()
export class MessageTemplatesService {
  constructor(private readonly prisma: PrismaService) { }

  async create(account_uuid: string, createMessageTemplateDto: CreateMessageTemplateDto): Promise<MessageTemplate> {
    try {
      const messageTemplate = await this.prisma.messageTemplate.create({
        data: {
          account_uuid,
          name: createMessageTemplateDto.name,
          channel: createMessageTemplateDto.channel,
          subject: createMessageTemplateDto.subject,
          content: createMessageTemplateDto.content,
          metadata: createMessageTemplateDto.metadata,
        },
      });

      return messageTemplate;
    } catch (error) {
      throw new Error(`Failed to create message template: ${error.message}`);
    }
  }

  async findAll(account_uuid: string): Promise<MessageTemplate[]> {
    try {
      const messageTemplates = await this.prisma.messageTemplate.findMany({
        where: { account_uuid },
        orderBy: { created_at: 'desc' },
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

      const messageTemplate = await this.prisma.messageTemplate.update({
        where: { uuid },
        data: {
          name: updateMessageTemplateDto.name,
          channel: updateMessageTemplateDto.channel,
          subject: updateMessageTemplateDto.subject,
          content: updateMessageTemplateDto.content,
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
}
