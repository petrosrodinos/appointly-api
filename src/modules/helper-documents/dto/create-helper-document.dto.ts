import { IsString } from 'class-validator';

export class CreateHelperDocumentDto {
    @IsString()
    file: Express.Multer.File;
}