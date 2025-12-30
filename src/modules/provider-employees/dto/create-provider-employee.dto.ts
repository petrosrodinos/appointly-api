import { CreateAccountDto } from '@/modules/account/dto/create-account.dto';
import { PartialType } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsNotEmpty, IsOptional } from 'class-validator';
import { EmployeeRole } from 'generated/prisma';

export class CreateProviderEmployeeDto extends PartialType(CreateAccountDto) {
    @IsBoolean()
    @IsOptional()
    active?: boolean;

    @IsNotEmpty()
    @IsEnum(EmployeeRole)
    role: EmployeeRole;
}
