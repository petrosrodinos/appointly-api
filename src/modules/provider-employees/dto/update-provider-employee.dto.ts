import { PartialType } from '@nestjs/swagger';
import { CreateProviderEmployeeDto } from './create-provider-employee.dto';
import { IsOptional, IsBoolean } from 'class-validator';

export class UpdateProviderEmployeeDto extends PartialType(CreateProviderEmployeeDto) {
    @IsOptional()
    @IsBoolean()
    active?: boolean;
}
