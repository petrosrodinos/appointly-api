import { IsString, IsUUID, IsOptional, IsBoolean, IsEnum, IsObject } from 'class-validator';
import { NoteType, NoteImportance } from 'generated/prisma';

export class CreateCustomerNoteDto {
    @IsString()
    @IsUUID()
    customer_uuid: string;

    @IsOptional()
    @IsString()
    title?: string;

    @IsString()
    content: string;

    @IsOptional()
    @IsBoolean()
    pinned?: boolean;

    @IsOptional()
    @IsBoolean()
    private?: boolean;

    @IsOptional()
    @IsEnum(NoteType)
    type?: NoteType;

    @IsOptional()
    @IsEnum(NoteImportance)
    importance?: NoteImportance;

    @IsOptional()
    @IsObject()
    metadata?: any;
}
