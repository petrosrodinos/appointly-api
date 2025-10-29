import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FilesInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { HelperDocumentsService } from './helper-documents.service';
import { CreateHelperDocumentDto } from './dto/create-helper-document.dto';
import { UpdateHelperDocumentDto } from './dto/update-helper-document.dto';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/shared/pipes/zod.validation.pipe';
import { HelperDocumentQuerySchema, HelperDocumentQueryType } from './dto/helper-document-query.schema';

@Controller('helper-documents')
export class HelperDocumentsController {
  constructor(private readonly helperDocumentsService: HelperDocumentsService) { }

  @Post()
  @UseGuards(JwtGuard)
  @UseInterceptors(
    FileInterceptor('document', {
      storage: memoryStorage(),
      fileFilter: (req, file, callback) => {
        const allowedMimes = [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'text/plain',
        ];
        if (!allowedMimes.includes(file.mimetype)) {
          return callback(
            new Error('Only PDF, Word, TXT files are allowed!'),
            false,
          );
        }
        callback(null, true);
      },
    }),
  )
  create(
    @CurrentUser('account_uuid') account_uuid: string,
    @UploadedFile() file: Express.Multer.File
  ) {
    try {
      return this.helperDocumentsService.create(account_uuid, file);
    } catch (error) {
      throw error;
    }
  }

  @Get()
  @UseGuards(JwtGuard)
  findAll(@CurrentUser('account_uuid') account_uuid: string, @Query(new ZodValidationPipe(HelperDocumentQuerySchema)) query: HelperDocumentQueryType) {
    try {
      return this.helperDocumentsService.findAll(account_uuid, query);
    } catch (error) {
      throw error;
    }
  }

  @Get(':uuid')
  @UseGuards(JwtGuard)
  findOne(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    try {
      return this.helperDocumentsService.findOne(uuid, account_uuid);
    } catch (error) {
      throw error;
    }
  }

  @Patch(':uuid')
  @UseGuards(JwtGuard)
  update(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string, @Body() updateHelperDocumentDto: UpdateHelperDocumentDto) {
    try {
      return this.helperDocumentsService.update(uuid, account_uuid, updateHelperDocumentDto);
    } catch (error) {
      throw error;
    }
  }

  @Delete(':uuid')
  @UseGuards(JwtGuard)
  remove(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    try {
      return this.helperDocumentsService.remove(uuid, account_uuid);
    } catch (error) {
      throw error;
    }
  }
}
