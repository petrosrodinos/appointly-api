import { CreateAccountDto } from '@/modules/account/dto/create-account.dto';
import { PartialType } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { CustomerTag } from 'generated/prisma';


export class CreateCustomerDto extends PartialType(CreateAccountDto) {
    @IsOptional()
    @IsEnum(CustomerTag)
    tag?: CustomerTag;
}
