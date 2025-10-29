import { Module } from '@nestjs/common';
import { HelperDocumentsService } from './helper-documents.service';
import { HelperDocumentsController } from './helper-documents.controller';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';
import { DocumentsModule } from '../documents/documents.module';
@Module({
  imports: [PrismaModule, DocumentsModule],
  controllers: [HelperDocumentsController],
  providers: [HelperDocumentsService],
})
export class HelperDocumentsModule { }
