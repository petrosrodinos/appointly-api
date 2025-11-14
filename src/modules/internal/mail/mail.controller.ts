import { Controller, Post, Body, Get } from '@nestjs/common';
import { TestMailService } from './mail.service';
import { CreateMailDto } from './dto/create-mail.dto';
import { Roles } from 'src/shared/decorators/roles.decorator';
import { UseGuards } from '@nestjs/common';
import { JwtGuard } from 'src/shared/guards/jwt.guard';
import { RolesGuard } from 'src/shared/guards/roles.guard';
import { CreateContact } from '@/integrations/notifications/sendgrid/interfaces/mail.interfaces';
import { AuthRoles } from 'src/modules/auth/interfaces/auth.interface';

@Controller('mail')
@UseGuards(JwtGuard, RolesGuard)
@Roles(AuthRoles.ADMIN)
export class MailController {
  constructor(private readonly mailService: TestMailService) { }

  @Post('send-email')
  create(@Body() createMailDto: CreateMailDto) {
    return this.mailService.create(createMailDto);
  }

  @Post('lists')
  createList(@Body() body: { name: string }) {
    return this.mailService.createList(body.name);
  }

  @Get('lists')
  getLists() {
    return this.mailService.getLists();
  }

  @Post('create-contact')
  createContact(@Body() data: CreateContact) {
    return this.mailService.createContact(data);
  }


}
