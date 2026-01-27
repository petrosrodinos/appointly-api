import { Injectable, BadRequestException } from '@nestjs/common';
import * as sharp from 'sharp';
import axios from 'axios';

@Injectable()
export class ImageService {
    async resizeFromUrl(url: string, size: number): Promise<string> {
        try {
            const response = await axios.get(url, {
                responseType: 'arraybuffer',
                timeout: 10000,
            });

            const buffer = Buffer.from(response.data);

            const resizedImage = await sharp(buffer)
                .resize(size, size)
                .png()
                .toBuffer();

            const formattedImage = `data:image/png;base64,${resizedImage.toString('base64')}`;

            return formattedImage;

        } catch (error) {
            throw new BadRequestException(`Failed to resize image: ${error.message}`);
        }
    }

    async resizeFromBuffer(buffer: Buffer, size: number): Promise<Buffer> {
        try {
            const resizedImage = await sharp(buffer)
                .resize(size, size)
                .png()
                .toBuffer();

            return resizedImage;
        } catch (error) {
            throw new BadRequestException(`Failed to resize image: ${error.message}`);
        }
    }
}
