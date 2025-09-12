import { IsArray, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateDocumentsDto {
    @IsArray()
    @IsNotEmpty()
    @IsString({ each: true })
    files: Express.Multer.File[]

    @IsString()
    @IsNotEmpty()
    account_uuid: string;

    @IsString()
    @IsOptional()
    service_uuid?: string;
}

export class CreateDocumentDto {
    @IsNotEmpty()
    @IsString()
    file: Express.Multer.File

    @IsString()
    @IsNotEmpty()
    account_uuid: string;

    @IsString()
    @IsOptional()
    service_uuid?: string;
}
