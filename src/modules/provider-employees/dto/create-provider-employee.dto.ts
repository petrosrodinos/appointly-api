import { CreateAccountDto } from '@/modules/account/dto/create-account.dto';
import { PartialType } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { EmployeeRole } from 'generated/prisma';

export class CreateProviderEmployeeDto extends PartialType(CreateAccountDto) {
    @IsNotEmpty()
    @IsEnum(EmployeeRole)
    role: EmployeeRole;
}
