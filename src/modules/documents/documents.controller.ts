import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { RolesGuard } from '@/shared/guards/roles.guard';
import { Roles } from '@/shared/decorators/roles.decorator';
import { AuthRoles } from '../auth/interfaces/auth.interface';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';

@Controller('documents')
@UseGuards(JwtGuard)
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) { }

  @Post()
  @UseGuards(RolesGuard)
  @Roles(AuthRoles.ADMIN)
  create(@Body() createDocumentDto: CreateDocumentDto) {
    return this.documentsService.create(createDocumentDto);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(AuthRoles.ADMIN)
  findAll() {
    return this.documentsService.findAll();
  }

  @Get('gcs')
  @UseGuards(RolesGuard)
  @Roles(AuthRoles.ADMIN)
  getGcsDocuments() {
    return this.documentsService.getGcsDocuments();
  }

  @Get(':uuid/base64')
  getBase64(@CurrentUser('account_uuid') account_uuid: string, @Param('uuid') uuid: string) {
    return this.documentsService.getBase64(account_uuid, uuid);
  }

  @Get(':uuid')
  @UseGuards(RolesGuard)
  @Roles(AuthRoles.ADMIN)
  findOne(@Param('uuid') uuid: string) {
    return this.documentsService.findOne(uuid);
  }

  @Delete('gcs/unused')
  @UseGuards(RolesGuard)
  @Roles(AuthRoles.ADMIN)
  deleteUnusedGcsDocuments() {
    return this.documentsService.deleteUnusedGcsDocuments();
  }

}
