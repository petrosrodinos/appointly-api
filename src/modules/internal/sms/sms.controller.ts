import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { TestSmsService } from './sms.service';
import { CreateSmDto } from './dto/create-sm.dto';
import { JwtGuard } from 'src/shared/guards/jwt.guard';
import { Roles } from 'src/shared/decorators/roles.decorator';
import { RolesGuard } from 'src/shared/guards/roles.guard';
import { AuthRoles } from 'src/modules/auth/interfaces/auth.interface';

@Controller('sms')
@UseGuards(JwtGuard, RolesGuard)
@Roles(AuthRoles.ADMIN)
export class SmsController {
  constructor(private readonly smsService: TestSmsService) { }

  @Post()
  create(@Body() createSmDto: CreateSmDto) {
    return this.smsService.create(createSmDto);
  }

}
