import { PartialType } from '@nestjs/swagger';
import { CreateClosurePeriodDto } from './create-closure-period.dto';

export class UpdateClosurePeriodDto extends PartialType(CreateClosurePeriodDto) { }
