import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { UpdateHelperDocumentDto } from './dto/update-helper-document.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { HelperDocumentQueryType } from './dto/helper-document-query.schema';
import { TextExtractionUtil } from './utils/text-extraction.util';
import { DocumentType } from 'generated/prisma';
import { DocumentsService } from '../documents/documents.service';
import { PineconeIndexes, UpsertDocumentInterface } from '@/integrations/storage/pinecone/interfaces/pinecone.interfaces';
import { PineconeService } from '@/integrations/storage/pinecone/pinecone.service';

@Injectable()
export class HelperDocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly documentsService: DocumentsService,
    private readonly pineconeService: PineconeService
  ) { }

  async create(account_uuid: string, file: Express.Multer.File) {
    try {

      if (!file) {
        throw new BadRequestException('File is required');
      }

      const rawText = await TextExtractionUtil.extractTextFromFile(file);

      if (!rawText || rawText.trim().length === 0) {
        throw new BadRequestException('Could not extract text from the file');
      }

      const document = await this.documentsService.create({
        file,
        account_uuid,
        type: DocumentType.HELPER_DOCUMENT,
      });

      const helperDocument = await this.prisma.helperDocument.create({
        data: {
          account_uuid: account_uuid,
          document_uuid: document.uuid,
          raw_text: rawText,
        }
      });

      const upsertData: UpsertDocumentInterface = {
        index_name: PineconeIndexes.UPLOADED_DOCUMENTS,
        id: helperDocument.uuid,
        text: rawText,
        metadata: {
          account_uuid: account_uuid,
          helper_document_uuid: helperDocument.uuid,
          type: DocumentType.HELPER_DOCUMENT,
          text: rawText,
        },
      };

      try {
        await this.pineconeService.upsertDocument(upsertData);

      } catch (error) {
        await this.remove(helperDocument.uuid, account_uuid);
        throw new BadRequestException('Failed to upsert document to Pinecone');
      }
      await this.prisma.document.update({
        where: { uuid: document.uuid },
        data: { helper_document_uuid: helperDocument.uuid }
      });

      return helperDocument;

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async findAll(account_uuid: string, query: HelperDocumentQueryType) {
    try {
      const { page, limit, document_uuid, order_by, order_direction } = query;
      const skip = (page - 1) * limit;

      const where: any = {
        account_uuid: account_uuid,
      };

      if (document_uuid) {
        where.document_uuid = document_uuid;
      }


      let orderBy: any;
      if (order_by === 'created_at') {
        orderBy = {
          created_at: order_direction
        };
      } else if (order_by === 'updated_at') {
        orderBy = {
          updated_at: order_direction
        };
      } else {
        orderBy = {
          created_at: 'desc'
        };
      }

      const [helperDocuments, total] = await Promise.all([
        this.prisma.helperDocument.findMany({
          where,
          include: {
            document: true,
          },
          skip,
          take: limit,
          orderBy,
        }),
        this.prisma.helperDocument.count({ where }),
      ]);

      const total_pages = Math.ceil(total / limit);
      const has_next = page < total_pages;
      const has_prev = page > 1;

      return {
        data: helperDocuments,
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

  async findOne(uuid: string, account_uuid: string) {
    try {
      const helperDocument = await this.prisma.helperDocument.findFirst({
        where: {
          uuid,
          account_uuid,
        },
        include: {
          document: true,
        },
      });

      if (!helperDocument) {
        throw new NotFoundException('Helper document not found');
      }

      return helperDocument;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  async update(uuid: string, account_uuid: string, updateHelperDocumentDto: UpdateHelperDocumentDto) {
    try {
      const existingHelperDocument = await this.prisma.helperDocument.findFirst({
        where: {
          uuid,
          account_uuid,
        },
      });

      if (!existingHelperDocument) {
        throw new NotFoundException('Helper document not found');
      }

      const helperDocument = await this.prisma.helperDocument.update({
        where: { uuid },
        data: {
          ...updateHelperDocumentDto,
        }
      });

      return helperDocument;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  async remove(uuid: string, account_uuid: string): Promise<{ message: string }> {
    try {
      const existingHelperDocument = await this.prisma.helperDocument.findFirst({
        where: {
          uuid,
          account_uuid,
        }
      });

      if (!existingHelperDocument) {
        throw new NotFoundException('Helper document not found');
      }

      await this.documentsService.removeAllByHelperDocument(existingHelperDocument.uuid, account_uuid);

      await this.pineconeService.deleteDocument({
        index_name: PineconeIndexes.UPLOADED_DOCUMENTS,
        id: existingHelperDocument.uuid,
      });

      await this.prisma.helperDocument.delete({
        where: { uuid },
      });

      return { message: 'Helper document deleted successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }


  async removeAllHelperDocuments(account_uuid: string) {

    try {

      const helperDocuments = await this.prisma.helperDocument.findMany({
        where: {
          account_uuid,
        },
      });

      await Promise.all(helperDocuments.map(async (helperDocument) => {
        await this.remove(helperDocument.uuid, account_uuid);
      }));

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
