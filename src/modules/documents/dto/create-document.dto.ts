import { IsArray, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { DocumentType } from "generated/prisma";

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

    @IsString()
    @IsOptional()
    customer_note_uuid?: string;

    @IsString()
    @IsOptional()
    chat_message_uuid?: string;

    @IsString()
    type: DocumentType;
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

    @IsString()
    @IsOptional()
    customer_note_uuid?: string;

    @IsString()
    @IsOptional()
    chat_message_uuid?: string;

    @IsString()
    @IsOptional()
    helper_document_uuid?: string;

    @IsString()
    type: DocumentType;
}
