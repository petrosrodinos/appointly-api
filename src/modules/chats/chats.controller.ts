import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, UseInterceptors, UploadedFiles } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { ChatsService } from './chats.service';
import { CreateChatDto, CreateChatMessageDto, CreateClientChatDto, CreateClientChatMessageDto, CreateLandingPageMessageDto, UpdateChatParticipantDto } from './dto/create-chat.dto';
import { UpdateChatDto } from './dto/update-chat.dto';
import { ChatQuerySchema, ChatQueryType, ChatMessageQuerySchema, ChatMessageQueryType, ClientChatMessageQuerySchema, ClientChatMessageQueryType } from './dto/chat-query.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { JwtGuard } from '../../shared/guards/jwt.guard';
import { ZodValidationPipe } from '../../shared/pipes/zod.validation.pipe';

@Controller('chats')
export class ChatsController {
  constructor(private readonly chatsService: ChatsService) { }

  @Post()
  @UseGuards(JwtGuard)
  create(@Body() createChatDto: CreateChatDto, @CurrentUser('account_uuid') account_uuid: string) {
    return this.chatsService.create(createChatDto, account_uuid);
  }

  // @Post('client')
  // createClientChat(@Body() createClientChatDto: CreateClientChatDto) {
  //   return this.chatsService.createClientChat(createClientChatDto);
  // }

  @Get()
  @UseGuards(JwtGuard)
  findAll(@Query(new ZodValidationPipe(ChatQuerySchema)) query: ChatQueryType, @CurrentUser('account_uuid') account_uuid: string) {
    return this.chatsService.findAll(query, account_uuid);
  }


  @Get('client')
  getClientChat(@Query(new ZodValidationPipe(ClientChatMessageQuerySchema)) query: ClientChatMessageQueryType) {
    return this.chatsService.getOrCreateClientChat(query);
  }

  @Get(':uuid')
  @UseGuards(JwtGuard)
  findOne(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string, @Query(new ZodValidationPipe(ChatMessageQuerySchema)) query: ChatMessageQueryType) {
    return this.chatsService.findOne(uuid, account_uuid, query);
  }


  @Patch(':uuid')
  @UseGuards(JwtGuard)
  update(@Param('uuid') uuid: string, @Body() updateChatDto: UpdateChatDto, @CurrentUser('account_uuid') account_uuid: string) {
    return this.chatsService.update(uuid, updateChatDto, account_uuid);
  }

  @Delete(':uuid')
  @UseGuards(JwtGuard)
  remove(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.chatsService.remove(uuid, account_uuid);
  }

  @Delete('messages/:message_uuid')
  @UseGuards(JwtGuard)
  deleteMessage(@Param('message_uuid') message_uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.chatsService.deleteMessage(message_uuid, account_uuid);
  }

  @Post(':chat_uuid/messages')
  @UseGuards(JwtGuard)
  createMessage(@Param('chat_uuid') chat_uuid: string, @Body() createChatMessageDto: CreateChatMessageDto, @CurrentUser('account_uuid') account_uuid: string) {
    return this.chatsService.createMessage(chat_uuid, createChatMessageDto, account_uuid);
  }

  @Post(':chat_uuid/messages/client')
  createClientMessage(@Param('chat_uuid') chat_uuid: string, @Body() createClientChatMessageDto: CreateClientChatMessageDto) {
    return this.chatsService.createClientMessage(chat_uuid, createClientChatMessageDto);
  }

  @Post('messages/landing-page')
  createLandingPageMessage(@Body() createLandingPageMessageDto: CreateLandingPageMessageDto) {
    return this.chatsService.createLandingPageMessage(createLandingPageMessageDto);
  }

  @Get(':chat_uuid/messages')
  @UseGuards(JwtGuard)
  findMessages(@Param('chat_uuid') chat_uuid: string, @Query(new ZodValidationPipe(ChatMessageQuerySchema)) query: ChatMessageQueryType, @CurrentUser('account_uuid') account_uuid: string) {
    return this.chatsService.findMessages(chat_uuid, query, account_uuid);
  }


  @Get('unread-count')
  @UseGuards(JwtGuard)
  getUnreadCount(@CurrentUser('account_uuid') account_uuid: string) {
    return this.chatsService.getUnreadCount(account_uuid);
  }

  @Patch(':chat_uuid/participant')
  @UseGuards(JwtGuard)
  updateParticipant(
    @Param('chat_uuid') chat_uuid: string,
    @Body() updateParticipantDto: UpdateChatParticipantDto,
    @CurrentUser('account_uuid') account_uuid: string
  ) {
    return this.chatsService.updateParticipant(chat_uuid, updateParticipantDto, account_uuid);
  }

  @Post(':chat_uuid/participant/:participant_uuid')
  @UseGuards(JwtGuard)
  addParticipant(
    @Param('chat_uuid') chat_uuid: string,
    @Param('participant_uuid') participant_uuid: string,
    @CurrentUser('account_uuid') account_uuid: string
  ) {
    return this.chatsService.addParticipant(chat_uuid, participant_uuid, account_uuid);
  }

  @Delete(':chat_uuid/participant/:participant_uuid')
  @UseGuards(JwtGuard)
  removeParticipant(
    @Param('chat_uuid') chat_uuid: string,
    @Param('participant_uuid') participant_uuid: string,
    @CurrentUser('account_uuid') account_uuid: string
  ) {
    return this.chatsService.removeParticipant(chat_uuid, participant_uuid, account_uuid);
  }


  @Patch('messages/:message_uuid/read')
  @UseGuards(JwtGuard)
  markMessageAsRead(@Param('message_uuid') message_uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.chatsService.markMessageAsRead(message_uuid, account_uuid);
  }


  @Post(':chat_uuid/messages/documents')
  @UseGuards(JwtGuard)
  @UseInterceptors(
    FilesInterceptor('documents', 10, {
      storage: memoryStorage(),
      fileFilter: (req, file, callback) => {
        const allowedMimes = [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'text/plain',
          'image/jpeg',
          'image/png',
        ];

        if (!allowedMimes.includes(file.mimetype)) {
          return callback(
            new Error('Only PDF, Word, TXT, and image files are allowed!'),
            false,
          );
        }
        callback(null, true);
      },
    }),
  )
  uploadDocuments(
    @CurrentUser('account_uuid') account_uuid: string,
    @Param('chat_uuid') chat_uuid: string,
    @UploadedFiles() files: Express.Multer.File[]
  ) {
    try {
      return this.chatsService.uploadDocuments(chat_uuid, account_uuid, files);
    } catch (error) {
      throw error;
    }
  }

  @Delete('messages/documents/:document_uuid')
  @UseGuards(JwtGuard)
  deleteDocument(@Param('document_uuid') document_uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.chatsService.deleteDocument(document_uuid, account_uuid);
  }

}
