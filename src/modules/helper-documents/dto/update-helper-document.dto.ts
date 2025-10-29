import { PartialType } from '@nestjs/swagger';
import { CreateHelperDocumentDto } from './create-helper-document.dto';
import { IsOptional, IsString } from 'class-validator';

export class UpdateHelperDocumentDto extends PartialType(CreateHelperDocumentDto) {
    @IsOptional()
    @IsString()
    raw_text?: string;

    @IsOptional()
    @IsString()
    vector_store_id?: string;
}