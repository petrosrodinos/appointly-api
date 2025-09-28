import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, UseInterceptors, UploadedFiles } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { CustomerNotesService } from './customer-notes.service';
import { CreateCustomerNoteDto } from './dto/create-customer-note.dto';
import { UpdateCustomerNoteDto } from './dto/update-customer-note.dto';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/shared/pipes/zod.validation.pipe';
import { CustomerNoteQuerySchema, CustomerNoteQueryType } from './dto/customer-note-query.schema';

@Controller('customer-notes')
export class CustomerNotesController {
  constructor(private readonly customerNotesService: CustomerNotesService) { }

  @Post()
  @UseGuards(JwtGuard)
  create(@CurrentUser('account_uuid') account_uuid: string, @Body() createCustomerNoteDto: CreateCustomerNoteDto) {
    try {
      return this.customerNotesService.create(account_uuid, createCustomerNoteDto);
    } catch (error) {
      throw error;
    }
  }
  @Get()
  @UseGuards(JwtGuard)
  findAll(@CurrentUser('account_uuid') account_uuid: string, @Query(new ZodValidationPipe(CustomerNoteQuerySchema)) query: CustomerNoteQueryType) {
    try {
      return this.customerNotesService.findAll(account_uuid, query);
    } catch (error) {
      throw error;
    }
  }

  @Get(':uuid')
  @UseGuards(JwtGuard)
  findOne(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    try {
      return this.customerNotesService.findOne(uuid, account_uuid);
    } catch (error) {
      throw error;
    }
  }

  @Patch(':uuid')
  @UseGuards(JwtGuard)
  update(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string, @Body() updateCustomerNoteDto: UpdateCustomerNoteDto) {
    try {
      return this.customerNotesService.update(uuid, account_uuid, updateCustomerNoteDto);
    } catch (error) {
      throw error;
    }
  }

  @Delete(':uuid')
  @UseGuards(JwtGuard)
  remove(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    try {
      return this.customerNotesService.remove(uuid, account_uuid);
    } catch (error) {
      throw error;
    }
  }

  @Post(':customer_note_uuid/documents')
  @UseGuards(JwtGuard)
  @UseInterceptors(
    FilesInterceptor('documents', 10, {
      storage: memoryStorage(),
      fileFilter: (req, file, callback) => {
        const allowedMimes = [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'text/plain',
          'image/jpeg',
          'image/png',
        ];

        if (!allowedMimes.includes(file.mimetype)) {
          return callback(
            new Error('Only PDF, Word, TXT, and image files are allowed!'),
            false,
          );
        }
        callback(null, true);
      },
    }),
  )
  uploadDocuments(
    @CurrentUser('account_uuid') account_uuid: string,
    @Param('customer_note_uuid') customer_note_uuid: string,
    @UploadedFiles() files: Express.Multer.File[]
  ) {
    try {
      return this.customerNotesService.uploadDocuments(customer_note_uuid, account_uuid, files);
    } catch (error) {
      throw error;
    }
  }

  @Delete(':customer_note_uuid/documents/:document_uuid')
  @UseGuards(JwtGuard)
  deleteDocument(@CurrentUser('account_uuid') account_uuid: string, @Param('document_uuid') document_uuid: string) {
    try {
      return this.customerNotesService.deleteDocument(account_uuid, document_uuid);
    } catch (error) {
      throw error;
    }
  }
}
