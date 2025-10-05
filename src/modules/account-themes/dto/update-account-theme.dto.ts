import { PartialType } from '@nestjs/swagger';
import { CreateAccountThemeDto } from './create-account-theme.dto';

export class UpdateAccountThemeDto extends PartialType(CreateAccountThemeDto) {}
