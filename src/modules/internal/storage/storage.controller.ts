import { Controller, Post, Delete, Get, Body, Param, Query, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MulterFile } from '../../../shared/types/multer.types';
import { GcsIntegrationService } from '@/integrations/storage/gcs/gcs.service';
import { UploadImageRequest, DeleteImageRequest, ListImagesRequest } from '@/integrations/storage/gcs/gcs.interfaces';
import { memoryStorage } from 'multer';

@Controller('storage')
export class StorageController {
    constructor(
        private readonly gcsService: GcsIntegrationService
    ) { }

    @Post('upload')
    @UseInterceptors(FileInterceptor('file', {
        storage: memoryStorage(),
    }))
    async uploadImage(
        @UploadedFile() file: MulterFile,
    ) {
        const request: UploadImageRequest = {
            file: file.buffer,
            filename: file.originalname,
            contentType: file.mimetype,
        };

        return this.gcsService.uploadImage(request);
    }

    @Post('upload-base64')
    async uploadImageFromBase64(
        @Body('base64Data') base64Data: string,
        @Body('filename') filename: string,
        @Body('contentType') contentType: string,
        @Body('folder') folder?: string,
    ) {
        return this.gcsService.uploadImageFromBase64(
            base64Data,
            filename,
            contentType,
            folder,
        );
    }

    @Delete('delete')
    async deleteImage(@Body() request: DeleteImageRequest) {
        return this.gcsService.deleteImage(request);
    }

    @Get('list')
    async listImages(@Query() query: ListImagesRequest) {
        return this.gcsService.listImages(query);
    }

    @Get('signed-url/:filename')
    async getSignedUrl(
        @Param('filename') filename: string,
        @Query('folder') folder?: string,
        @Query('expiresInMinutes') expiresInMinutes?: number
    ) {
        return this.gcsService.getSignedUrl(
            filename,
            folder,
            expiresInMinutes ? parseInt(expiresInMinutes.toString()) : 60
        );
    }
}

