import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateCustomerNoteDto } from './dto/create-customer-note.dto';
import { UpdateCustomerNoteDto } from './dto/update-customer-note.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { CustomerNoteQueryType } from './dto/customer-note-query.schema';
import { CustomerNote, CustomerNoteListResponse } from './interfaces/customer-note.interface';
import { NoteImportance, NoteType, DocumentType } from 'generated/prisma';
import { DocumentsService } from '../documents/documents.service';
import { UploadImageResponse } from '@/integrations/storage/gcs/gcs.interfaces';

@Injectable()
export class CustomerNotesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly documentsService: DocumentsService
  ) { }

  async create(account_uuid: string, createCustomerNoteDto: CreateCustomerNoteDto): Promise<CustomerNote> {
    try {
      const customer = await this.prisma.customer.findFirst({
        where: {
          uuid: createCustomerNoteDto.customer_uuid,
          provider_uuid: account_uuid,
        },
      });

      if (!customer) {
        throw new BadRequestException('Customer not found or access denied');
      }

      const customerNote = await this.prisma.customerNote.create({
        data: {
          provider_uuid: account_uuid,
          customer_uuid: createCustomerNoteDto.customer_uuid,
          title: createCustomerNoteDto.title,
          content: createCustomerNoteDto.content,
          pinned: createCustomerNoteDto.pinned || false,
          private: createCustomerNoteDto.private || false,
          type: createCustomerNoteDto.type || NoteType.NOTE,
          importance: createCustomerNoteDto.importance || NoteImportance.NORMAL,
          metadata: createCustomerNoteDto.metadata,
        }
      });

      return customerNote;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async findAll(account_uuid: string, query: CustomerNoteQueryType): Promise<CustomerNoteListResponse> {
    try {
      const { page, limit, search, customer_uuid, type, importance, pinned, private: isPrivate, order_by, order_direction } = query;
      const skip = (page - 1) * limit;

      const where: any = {
        provider_uuid: account_uuid,
      };

      if (customer_uuid) {
        where.customer_uuid = customer_uuid;
      }

      if (type) {
        where.type = type;
      }

      if (importance) {
        where.importance = importance;
      }

      if (pinned !== undefined) {
        where.pinned = pinned;
      }

      if (isPrivate !== undefined) {
        where.private = isPrivate;
      }

      if (search) {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { content: { contains: search, mode: 'insensitive' } },
        ];
      }

      let orderBy: any[];
      if (order_by === 'created_at') {
        orderBy = [
          { pinned: 'desc' },
          { created_at: order_direction }
        ];
      } else if (order_by === 'updated_at') {
        orderBy = [
          { pinned: 'desc' },
          { updated_at: order_direction }
        ];
      } else if (order_by === 'title') {
        orderBy = [
          { pinned: 'desc' },
          { title: order_direction }
        ];
      } else if (order_by === 'type') {
        orderBy = [
          { pinned: 'desc' },
          { type: order_direction }
        ];
      } else if (order_by === 'importance') {
        orderBy = [
          { pinned: 'desc' },
          { importance: order_direction }
        ];
      } else {
        orderBy = [
          { pinned: 'desc' },
          { created_at: 'desc' }
        ];
      }

      const [customerNotes, total] = await Promise.all([
        this.prisma.customerNote.findMany({
          where,
          include: {
            documents: true,
          },
          skip,
          take: limit,
          orderBy,
        }),
        this.prisma.customerNote.count({ where }),
      ]);

      const total_pages = Math.ceil(total / limit);
      const has_next = page < total_pages;
      const has_prev = page > 1;

      return {
        data: customerNotes,
        pagination: {
          total,
          page,
          limit,
          total_pages,
          has_next,
          has_prev,
        },
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async findOne(uuid: string, account_uuid: string): Promise<CustomerNote> {
    try {
      const customerNote = await this.prisma.customerNote.findFirst({
        where: {
          uuid,
          provider_uuid: account_uuid,
        },
        include: {
          documents: true,
        },
      });

      if (!customerNote) {
        throw new NotFoundException('Customer note not found');
      }

      return customerNote;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  async update(uuid: string, account_uuid: string, updateCustomerNoteDto: UpdateCustomerNoteDto): Promise<CustomerNote> {
    try {
      const existingNote = await this.prisma.customerNote.findFirst({
        where: {
          uuid,
          provider_uuid: account_uuid,
        },
      });

      if (!existingNote) {
        throw new NotFoundException('Customer note not found');
      }

      const customerNote = await this.prisma.customerNote.update({
        where: { uuid },
        data: {
          ...updateCustomerNoteDto,
        }
      });

      return customerNote;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  async remove(uuid: string, account_uuid: string): Promise<{ message: string }> {
    try {
      const existingNote = await this.prisma.customerNote.findFirst({
        where: {
          uuid,
          provider_uuid: account_uuid,
        },
      });

      if (!existingNote) {
        throw new NotFoundException('Customer note not found');
      }

      await this.documentsService.removeAllByCustomerNote(uuid, account_uuid);

      await this.prisma.customerNote.delete({
        where: { uuid },
      });

      return { message: 'Customer note deleted successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  async uploadDocuments(customer_note_uuid: string, account_uuid: string, files: Express.Multer.File[]): Promise<UploadImageResponse[]> {
    try {
      const customerNote = await this.prisma.customerNote.findFirst({
        where: {
          uuid: customer_note_uuid,
          provider_uuid: account_uuid
        },
        include: { documents: true },
      });

      if (!customerNote) {
        throw new NotFoundException(`Customer note not found`);
      }

      if (!files || files.length === 0) {
        throw new BadRequestException('No files provided');
      }

      const validFiles = files.filter(file => file && file.buffer && file.originalname);
      if (validFiles.length === 0) {
        throw new BadRequestException('No valid files provided');
      }

      const documentData = await this.documentsService.createMultiple({
        files: validFiles,
        account_uuid,
        customer_note_uuid,
        type: DocumentType.NOTE_DOCUMENT
      });

      return documentData;
    } catch (error) {
      throw new BadRequestException(`Failed to upload documents: ${error.message}`);
    }
  }

  async deleteDocument(account_uuid: string, document_uuid: string): Promise<void> {
    try {
      await this.documentsService.remove(document_uuid, account_uuid);
    } catch (error) {
      throw new BadRequestException(`Failed to delete document: ${error.message}`);
    }
  }
}
