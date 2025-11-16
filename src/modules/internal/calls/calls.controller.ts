import { Controller, Post, Body, UseGuards, Param, Get } from '@nestjs/common';
import { JwtGuard } from 'src/shared/guards/jwt.guard';
import { Roles } from 'src/shared/decorators/roles.decorator';
import { RolesGuard } from 'src/shared/guards/roles.guard';
import { AuthRoles } from 'src/modules/auth/interfaces/auth.interface';
import { CreateCallDto } from './dto/create-call.dto';
import { TestCallsService } from './calls.service';

@Controller('calls')
@UseGuards(JwtGuard, RolesGuard)
@Roles(AuthRoles.ADMIN)
export class CallsController {
  constructor(private readonly callsService: TestCallsService) { }

  @Post()
  create(@Body() createCallDto: CreateCallDto) {
    return this.callsService.create(createCallDto);
  }

  @Get(':call_sid')
  getCall(@Param('call_sid') call_sid: string) {
    return this.callsService.getCall(call_sid);
  }

}
