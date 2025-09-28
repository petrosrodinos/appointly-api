import { IsEnum, IsOptional } from 'class-validator';
import { CustomerTag } from 'generated/prisma';

export class UpdateCustomerDto {
    @IsOptional()
    @IsEnum(CustomerTag)
    tag?: CustomerTag;
}