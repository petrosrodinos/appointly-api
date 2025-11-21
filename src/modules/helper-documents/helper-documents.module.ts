import { Module } from '@nestjs/common';
import { HelperDocumentsService } from './helper-documents.service';
import { HelperDocumentsController } from './helper-documents.controller';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';
import { DocumentsModule } from '../documents/documents.module';
import { PineconeModule } from '@/integrations/storage/pinecone/pinecone.module';
@Module({
  imports: [PrismaModule, DocumentsModule, PineconeModule],
  controllers: [HelperDocumentsController],
  providers: [HelperDocumentsService],
  exports: [HelperDocumentsService],
})
export class HelperDocumentsModule { }
