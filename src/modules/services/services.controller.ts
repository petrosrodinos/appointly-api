import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, UseInterceptors, UploadedFiles } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ServicesService } from './services.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/shared/pipes/zod.validation.pipe';
import { ServicesQuerySchema, ServicesQueryType } from './dto/services-query.schema';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { memoryStorage } from 'multer';

@Controller('services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) { }

  @Post()
  @UseGuards(JwtGuard)
  create(@CurrentUser('account_uuid') account_uuid: string, @Body() createServiceDto: CreateServiceDto) {
    return this.servicesService.create(account_uuid, createServiceDto);
  }

  @Get()
  @UseGuards(JwtGuard)
  findAll(@CurrentUser('account_uuid') account_uuid: string, @Query(new ZodValidationPipe(ServicesQuerySchema)) query: ServicesQueryType) {
    return this.servicesService.findAll(account_uuid, query);
  }


  @Get(':uuid')
  findOne(@Param('uuid') uuid: string) {
    return this.servicesService.findOne(uuid);
  }

  @Patch(':uuid/visibility')
  @UseGuards(JwtGuard)
  toggleVisibility(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.servicesService.toggleVisibility(uuid, account_uuid);
  }

  @Patch(':uuid')
  @UseGuards(JwtGuard)
  update(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string, @Body() updateServiceDto: UpdateServiceDto) {
    return this.servicesService.update(uuid, account_uuid, updateServiceDto);
  }


  @Delete(':uuid')
  @UseGuards(JwtGuard)
  remove(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.servicesService.remove(uuid, account_uuid);
  }

  @Post(':service_uuid/images')
  @UseGuards(JwtGuard)
  @UseInterceptors(FilesInterceptor('images', 10, {
    storage: memoryStorage(),
    fileFilter: (req, file, callback) => {
      if (!file.mimetype.match(/\/(jpg|jpeg|png)$/)) {
        return callback(new Error('Only image files are allowed!'), false);
      }
      callback(null, true);
    },
  }))
  uploadImages(
    @CurrentUser('account_uuid') account_uuid: string,
    @Param('service_uuid') service_uuid: string,
    @UploadedFiles() files: Express.Multer.File[]
  ) {
    return this.servicesService.uploadImages(service_uuid, account_uuid, files);
  }


  @Delete(':service_uuid/images/:image_uuid')
  @UseGuards(JwtGuard)
  deleteImage(@CurrentUser('account_uuid') account_uuid: string, @Param('image_uuid') image_uuid: string) {
    return this.servicesService.deleteImage(account_uuid, image_uuid);
  }
}
