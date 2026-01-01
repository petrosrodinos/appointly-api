import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateDocumentDto, CreateDocumentsDto } from './dto/create-document.dto';
import { GcsService } from '@/integrations/storage/gcs/services/gcs.service';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { UploadImageRequest } from '@/integrations/storage/gcs/interfaces/gcs.interfaces';
import { Document } from 'generated/prisma';
import { bufferToBase64 } from '@/shared/utils/images/image-base64.utils';
import * as pLimit from 'p-limit';

@Injectable()
export class DocumentsService {

  constructor(
    private readonly prisma: PrismaService,
    private readonly gcsService: GcsService
  ) { }


  async create(createDocumentDto: CreateDocumentDto): Promise<Document> {

    try {
      const request: UploadImageRequest = {
        file: createDocumentDto.file.buffer,
        filename: createDocumentDto.file.originalname,
        contentType: createDocumentDto.file.mimetype,
      };

      const imageData = await this.gcsService.uploadImage(request);

      const document = await this.prisma.document.create({
        data: {
          filename: imageData.filename,
          url: imageData.url,
          mimetype: imageData.contentType,
          size: imageData.size,
          path: imageData.path,
          account_uuid: createDocumentDto.account_uuid,
          service_uuid: createDocumentDto.service_uuid,
          customer_note_uuid: createDocumentDto.customer_note_uuid,
          helper_document_uuid: createDocumentDto.helper_document_uuid,
          type: createDocumentDto.type,
        },
      });

      return document;
    } catch (error) {
      throw new BadRequestException('Failed to create document');
    }
  }

  async createMultiple(createDocumentsDto: CreateDocumentsDto) {

    try {

      const requests: UploadImageRequest[] = createDocumentsDto.files.map((file) => ({
        file: file.buffer,
        filename: file.originalname,
        contentType: file.mimetype,
      }));

      const imageData = await this.gcsService.uploadMultipleImages(requests);

      const documents = await this.prisma.document.createMany({
        data: imageData.map((image) => ({
          filename: image.filename,
          url: image.url,
          mimetype: image.contentType,
          size: image.size,
          path: image.path,
          type: createDocumentsDto?.type,
          account_uuid: createDocumentsDto.account_uuid,
          service_uuid: createDocumentsDto?.service_uuid,
          customer_note_uuid: createDocumentsDto?.customer_note_uuid,
          chat_message_uuid: createDocumentsDto?.chat_message_uuid,
        })),
      });

      return documents;
    } catch (error) {
      console.log("error", error);
      throw new BadRequestException('Failed to create documents');
    }
  }

  async findAll() {
    try {
      const documents = await this.prisma.document.findMany();
      return documents;
    } catch (error) {
      throw new BadRequestException('Failed to fetch documents');
    }
  }

  async getGcsDocuments() {
    try {
      const documents = await this.gcsService.listImages({});
      return documents;
    } catch (error) {
      throw new BadRequestException('Failed to fetch documents');
    }
  }

  async findOne(uuid: string) {
    try {
      const document = await this.prisma.document.findUnique({
        where: { uuid },
      });
      return document;
    } catch (error) {
      throw new BadRequestException('Failed to fetch document');
    }
  }

  async remove(uuid: string, account_uuid: string) {
    try {

      const document = await this.prisma.document.delete({
        where: { uuid, account_uuid },
      });

      await this.gcsService.deleteImage({
        filename: document.filename,
        folder: document.path,
      });

      return document;
    } catch (error) {
      throw new BadRequestException('Failed to delete document');
    }
  }

  async deleteUnusedGcsDocuments() {
    try {
      const gcsDocuments = await this.getGcsDocuments();
      const limit = pLimit(10);

      await Promise.all(
        gcsDocuments.documents.map((gcsDocument) =>
          limit(async () => {
            const document = await this.prisma.document.findFirst({
              where: { path: gcsDocument.name },
            });

            if (!document) {
              await this.gcsService.deleteImage({
                filename: gcsDocument.name,
              });
            }
          })
        )
      );
    } catch (error) {
      throw new BadRequestException('Failed to delete unused GCS documents');
    }
  }

  async removeAllByService(service_uuid: string, account_uuid: string) {
    try {

      const documents = await this.prisma.document.findMany({
        where: { service_uuid, account_uuid },
      });

      await this.prisma.document.deleteMany({
        where: { service_uuid, account_uuid },
      });

      await Promise.all(documents.map((document) => this.gcsService.deleteImage({
        filename: document.filename,
        folder: document.path,
      })));

      return documents;
    }
    catch (error) {
      throw new BadRequestException('Failed to delete documents');
    }
  }

  async removeAllByCustomerNote(customer_note_uuid: string, account_uuid: string) {
    try {

      const documents = await this.prisma.document.findMany({
        where: { customer_note_uuid, account_uuid },
      });

      await this.prisma.document.deleteMany({
        where: { customer_note_uuid, account_uuid },
      });

      await Promise.all(documents.map((document) => this.gcsService.deleteImage({
        filename: document.filename,
        folder: document.path,
      })));

      return documents;
    }
    catch (error) {
      throw new BadRequestException('Failed to delete documents');
    }
  }


  async removeAllByChatMessage(chat_message_uuid: string, account_uuid: string) {
    try {

      const documents = await this.prisma.document.findMany({
        where: { chat_message_uuid, account_uuid },
      });

      await Promise.all(documents.map((document) => this.gcsService.deleteImage({
        filename: document.filename,
        folder: document.path,
      })));

      return documents;
    }
    catch (error) {
      throw new BadRequestException('Failed to delete documents');
    }
  }


  async removeHelperDocument(helper_document_uuid: string, account_uuid: string) {
    try {

      const document = await this.prisma.document.findUnique({
        where: { helper_document_uuid, account_uuid },
      });

      if (!document) {
        throw new NotFoundException('Document not found');
      }

      const deletedDocument = await this.gcsService.deleteImage({
        filename: document.filename,
        folder: document.path,
      })

      await this.prisma.document.delete({
        where: { uuid: document.uuid },
      });

      return deletedDocument;

    } catch (error) {
      throw new BadRequestException('Failed to delete document');
    }
  }


  async removeAllByAccount(account_uuid: string) {
    try {

      const documents = await this.prisma.document.findMany({
        where: { account_uuid },
      });

      await Promise.all(documents.map((document) => this.gcsService.deleteImage({
        filename: document.filename,
        folder: document.path,
      })));

      return documents;

    } catch (error) {
      throw new BadRequestException('Failed to delete documents');
    }
  }

  async reorder(images: { uuid: string, order: number }[], account_uuid: string) {
    try {

      const documents = await this.prisma.document.findMany({
        where: { account_uuid, uuid: { in: images.map((image) => image.uuid) } },
      });

      await Promise.all(documents.map((document) => this.prisma.document.update({
        where: { uuid: document.uuid },
        data: { order: images.find((image) => image.uuid === document.uuid)?.order || 0 },
      })));

      return documents;

    } catch (error) {
      throw new BadRequestException(`Failed to reorder documents: ${error.message}`);
    }
  }

  async getBase64(account_uuid: string, uuid: string): Promise<string> {
    try {
      const document = await this.prisma.document.findFirst({
        where: { uuid, account_uuid },
      });

      if (!document) {
        throw new BadRequestException('Document not found');
      }

      const downloadResponse = await this.gcsService.downloadImage({
        filename: document.path,
      });

      const base64 = bufferToBase64(downloadResponse.buffer, downloadResponse.contentType);

      return base64;
    } catch (error) {
      throw new BadRequestException(`Failed to get document base64: ${error.message}`);
    }
  }
}
