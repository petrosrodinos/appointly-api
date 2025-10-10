import { MailIntegrationService } from '@/integrations/notifications/mail/services/mail.service';
import { Injectable } from '@nestjs/common';
import { CreateMailDto } from './dto/create-mail.dto';
import { CreateContact } from '@/integrations/notifications/mail/interfaces/mail.interfaces';

@Injectable()
export class MailService {

  constructor(
    private readonly mailService: MailIntegrationService
  ) { }

  create(createMailDto: CreateMailDto) {
    return this.mailService.sendEmail(createMailDto);
  }

  createList(name: string) {
    return this.mailService.createList(name);
  }

  getLists() {
    return this.mailService.getLists();
  }

  createContact(data: CreateContact) {
    return this.mailService.createContact(data);
  }


}
