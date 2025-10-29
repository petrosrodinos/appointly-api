import { BadRequestException } from '@nestjs/common';
import * as textract from 'textract';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

export class TextExtractionUtil {
    static async extractTextFromFile(file: Express.Multer.File): Promise<string> {
        try {
            const mimetype = file.mimetype;

            if (mimetype === 'text/plain' || file.originalname.endsWith('.txt')) {
                return file.buffer.toString('utf-8');
            }

            const tempPath = await this.saveTempFile(file);

            try {
                const text = await new Promise<string>((resolve, reject) => {
                    textract.fromFileWithPath(tempPath, (error: any, extractedText: string) => {
                        if (error) {
                            reject(error);
                        } else {
                            resolve(extractedText || '');
                        }
                    });
                });
                return text;
            } finally {
                this.deleteTempFile(tempPath);
            }
        } catch (error) {
            throw new BadRequestException(`Failed to extract text: ${error.message}`);
        }
    }

    private static async saveTempFile(file: Express.Multer.File): Promise<string> {
        const tempDir = os.tmpdir();
        const tempFileName = `temp_${Date.now()}_${file.originalname}`;
        const tempPath = path.join(tempDir, tempFileName);

        await fs.promises.writeFile(tempPath, file.buffer);

        return tempPath;
    }

    private static async deleteTempFile(filePath: string): Promise<void> {
        try {
            if (await fs.promises.access(filePath).then(() => true).catch(() => false)) {
                await fs.promises.unlink(filePath);
            }
        } catch (error) {
        }
    }

    static async generateVectorStoreId(document_uuid: string, account_uuid: string): Promise<string> {
        return `helper_doc_${account_uuid}_${document_uuid}_${Date.now()}`;
    }
}
