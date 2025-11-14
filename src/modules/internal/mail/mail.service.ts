import { MailService } from '@/integrations/notifications/sendgrid/services/mail.service';
import { Injectable } from '@nestjs/common';
import { CreateMailDto } from './dto/create-mail.dto';
import { CreateContact } from '@/integrations/notifications/sendgrid/interfaces/mail.interfaces';
import { ListService } from '@/integrations/notifications/sendgrid/services/list.service';

@Injectable()
export class TestMailService {

  constructor(
    private readonly mailService: MailService,
    private readonly listService: ListService
  ) { }

  create(createMailDto: CreateMailDto) {
    return this.mailService.sendEmail(createMailDto);
  }

  createList(name: string) {
    return this.listService.createList(name);
  }

  getLists() {
    return this.listService.getLists();
  }

  createContact(data: CreateContact) {
    return this.listService.createContact(data);
  }


}
