import { MailIntegrationService } from '@/integrations/notfications/mail/mail.service';
import { Injectable } from '@nestjs/common';
import { CreateMailDto } from './dto/create-mail.dto';
import { AddRecipientsToList, CreateContact, GetListRecipients } from '@/integrations/notfications/mail/mail.interfaces';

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
