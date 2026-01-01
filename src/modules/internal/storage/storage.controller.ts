import { Controller, Post, Delete, Get, Body, Param, Query, UseInterceptors, UploadedFile, UseGuards } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MulterFile } from '../../../shared/types/multer.types';
import { GcsService } from '@/integrations/storage/gcs/services/gcs.service';
import { UploadImageRequest, DeleteImageRequest, ListImagesRequest } from '@/integrations/storage/gcs/interfaces/gcs.interfaces';
import { memoryStorage } from 'multer';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { RolesGuard } from '@/shared/guards/roles.guard';
import { Roles } from '@/shared/decorators/roles.decorator';
import { AuthRoles } from '@/modules/auth/interfaces/auth.interface';

@Controller('storage')
@UseGuards(JwtGuard, RolesGuard)
@Roles(AuthRoles.ADMIN)
export class StorageController {
    constructor(
        private readonly gcsService: GcsService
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

