import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../core/databases/prisma/prisma.service';
import { CreateChatDto, CreateChatMessageDto, CreateClientChatDto, CreateClientChatMessageDto, CreateLandingPageMessageDto, UpdateChatParticipantDto } from './dto/create-chat.dto';
import { UpdateChatDto } from './dto/update-chat.dto';
import { ChatQueryType, ChatMessageQueryType, ClientChatMessageQueryType } from './dto/chat-query.dto';
import { ChatType, ChatParticipantRole, ChatMessageType, ChatMessageStatus, DocumentType, AccountType } from 'generated/prisma';
import { DocumentsService } from '../documents/documents.service';
import { SmsIntegrationService } from '@/integrations/notifications/sms/services/sms.service';
import { ChatMessageService } from '@/integrations/notifications/mail/services/chat-message.service';
import { ChatMessageUtils } from '@/integrations/notifications/mail/utils/chat-message.utils';

@Injectable()
export class ChatsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly documentsService: DocumentsService,
    private readonly smsService: SmsIntegrationService,
    private readonly chatMessageService: ChatMessageService,
  ) { }

  async create(createChatDto: CreateChatDto, account_uuid: string) {
    try {
      const { participant_uuids, ...chatData } = createChatDto;

      if (!participant_uuids.includes(account_uuid)) {
        participant_uuids.push(account_uuid);
      }

      const participant = await this.prisma.chatParticipant.findFirst({
        where: {
          chat: {
            participants: {
              every: {
                account_uuid: { in: participant_uuids },
              }
            }
          }
        },
      });

      if (participant) {
        throw new BadRequestException('Chat already exists');
      }

      const participantsData = participant_uuids.map((uuid) => ({
        account_uuid: uuid,
        role: uuid === account_uuid ? ChatParticipantRole.OWNER : ChatParticipantRole.MEMBER,
      }));

      const chat = await this.prisma.chat.create({
        data: {
          ...chatData,
          provider_uuid: account_uuid,
          type: chatData.type || ChatType.DIRECT,
          participants: {
            create: participantsData,
          },
        }
      });

      return chat;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async createClientChat(createClientChatDto: CreateClientChatDto) {
    try {
      const { client_uuid, provider_uuid } = createClientChatDto;

      const accounts = await this.prisma.account.findMany({
        where: {
          OR: [
            { uuid: client_uuid },
            { uuid: provider_uuid },
          ],
        },
      });

      if (accounts.length !== 2) {
        throw new BadRequestException('Accounts not found');
      }

      const participant = await this.prisma.chatParticipant.findFirst({
        where: {
          account_uuid: client_uuid,
          chat: {
            participants: {
              some: {
                account_uuid: provider_uuid,
              }
            }
          }
        },
      });

      if (participant) {
        throw new BadRequestException('Chat already exists');
      }

      const chat = await this.create({
        participant_uuids: [client_uuid],
        type: ChatType.DIRECT,
      }, provider_uuid);

      return chat;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async findAll(query: ChatQueryType, account_uuid: string) {
    try {
      const { page = 1, limit = 10, search, type } = query;

      const where: any = {
        participants: {
          some: {
            account_uuid,
          },
        },
      };

      if (type) {
        where.type = type;
      }

      if (search) {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          {
            participants: {
              some: {
                account: {
                  OR: [
                    { first_name: { contains: search, mode: 'insensitive' } },
                    { last_name: { contains: search, mode: 'insensitive' } },
                    { email: { contains: search, mode: 'insensitive' } },
                    { phone: { contains: search, mode: 'insensitive' } },
                  ],
                },
              },
            },
          },
        ];
      }

      const [chats, total] = await Promise.all([
        this.prisma.chat.findMany({
          where,
          include: {
            participants: {
              include: {
                account: true,
              },
            },
            messages: {
              orderBy: { created_at: 'desc' },
              take: 1,
              include: {
                sender: true,
              },
            },
          },
          orderBy: { updated_at: 'desc' },
          skip: (page - 1) * limit,
          take: limit,
        }),
        this.prisma.chat.count({ where }),
      ]);

      const total_pages = Math.ceil(total / limit);
      const has_next = page < total_pages;
      const has_prev = page > 1;

      return {
        data: chats,
        pagination: {
          total,
          page,
          limit,
          total_pages,
          has_next,
          has_prev,
        },
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async findOne(uuid: string, account_uuid: string, query: ChatMessageQueryType) {
    try {

      const { page = 1, limit = 50 } = query;

      const chat = await this.prisma.chat.findUnique({
        where: { uuid },
        include: {
          participants: {
            include: {
              account: {
                include: {
                  logo: true,
                },
              }
            },
          },
          messages: {
            orderBy: { created_at: 'desc' },
            take: limit,
            // skip: (page - 1) * limit,
            include: {
              sender: {
                include: {
                  logo: true,
                },
              },
              documents: true,
            },
          },
        },
      });

      if (!chat) {
        throw new NotFoundException('Chat not found');
      }

      const isParticipant = chat.participants.some(
        (p) => p.account_uuid === account_uuid
      );

      if (!isParticipant) {
        throw new ForbiddenException('You are not a participant in this chat');
      }

      return chat;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async getOrCreateClientChat(query: ClientChatMessageQueryType) {

    try {

      const { client_uuid, provider_uuid } = query;

      const existingChat = await this.prisma.chat.findFirst({
        where: {
          type: ChatType.DIRECT,
          participants: {
            every: {
              account_uuid: { in: [client_uuid, provider_uuid] },
            }
          }
        },
      });

      let chat = null;

      if (!existingChat) {

        const accounts = await this.prisma.account.findMany({
          where: {
            OR: [
              { uuid: client_uuid },
              { uuid: provider_uuid },
            ],
          },
        });

        if (accounts.length !== 2) {
          throw new BadRequestException('Accounts not found');
        }

        const newChat = await this.create({
          participant_uuids: [client_uuid, provider_uuid],
          type: ChatType.DIRECT,
        }, provider_uuid);

        chat = await this.findOne(newChat.uuid, client_uuid, {});

      } else {
        chat = await this.findOne(existingChat.uuid, client_uuid, {});
      }

      return chat;

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async update(uuid: string, updateChatDto: UpdateChatDto, account_uuid: string) {
    try {
      const chat = await this.prisma.chat.findUnique({
        where: { uuid },
        include: {
          participants: true,
        },
      });

      if (!chat) {
        throw new NotFoundException('Chat not found');
      }

      const participant = chat.participants.find(
        (p) => p.account_uuid === account_uuid
      );

      if (!participant || participant.role !== ChatParticipantRole.OWNER) {
        throw new ForbiddenException('Only chat owner can update the chat');
      }

      const updatedChat = await this.prisma.chat.update({
        where: { uuid },
        data: updateChatDto
      });

      return updatedChat;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async remove(uuid: string, account_uuid: string) {
    try {
      const chat = await this.prisma.chat.findUnique({
        where: { uuid },
        include: {
          participants: true,
          messages: true,
        },
      });

      if (!chat) {
        throw new NotFoundException('Chat not found');
      }

      const participant = chat.participants.find(
        (p) => p.account_uuid === account_uuid
      );

      if (!participant || participant.role !== ChatParticipantRole.OWNER) {
        throw new ForbiddenException('Only chat owner can delete the chat');
      }

      await Promise.all(chat.messages.map((message) => this.documentsService.removeAllByChatMessage(message.uuid, account_uuid)));

      await this.prisma.chat.delete({
        where: { uuid },
      });

      return { message: 'Chat deleted successfully' };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async deleteMessage(message_uuid: string, account_uuid: string) {

    try {

      const message = await this.prisma.chatMessage.findUnique({
        where: { uuid: message_uuid, sender_uuid: account_uuid },
      });

      if (!message) {
        throw new NotFoundException('Message not found');
      }

      await this.documentsService.removeAllByChatMessage(message.uuid, account_uuid);

      await this.prisma.chatMessage.delete({
        where: { uuid: message.uuid },
      });

      return message;
    }

    catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async createMessage(chat_uuid: string, createChatMessageDto: CreateChatMessageDto, account_uuid?: string) {
    try {
      const { ...messageData } = createChatMessageDto;

      if (!account_uuid) {
        throw new BadRequestException('Sender UUID is required');
      }

      const chat = await this.prisma.chat.findUnique({
        where: { uuid: chat_uuid },
        include: {
          participants: true,
        },
      });

      if (!chat) {
        throw new NotFoundException('Chat not found');
      }

      const isParticipant = chat.participants.some(
        (p) => p.account_uuid === account_uuid
      );

      if (!isParticipant) {
        throw new ForbiddenException('You are not a participant in this chat');
      }

      const message = await this.prisma.chatMessage.create({
        data: {
          ...messageData,
          chat_uuid,
          sender_uuid: account_uuid,
          type: messageData.type || ChatMessageType.MESSAGE,
          status: ChatMessageStatus.SENT,
        }
      });

      await this.prisma.chat.update({
        where: { uuid: chat_uuid },
        data: { updated_at: new Date() },
      });

      if (message.type !== ChatMessageType.MESSAGE && message.type !== ChatMessageType.DOCUMENT) {

        const participants = await this.prisma.chatParticipant.findMany({
          where: {
            chat_uuid,
          },
          include: {
            account: true,
          },
        });

        const providerAccount = participants.find((p) => p.account_uuid === chat.provider_uuid);
        const recipients = participants.filter((p) => p.account_uuid !== account_uuid).map((p) => p.account);

        if (message.type === ChatMessageType.EMAIL) {

          await this.chatMessageService.sendBulkChatMessages(message.content, providerAccount.account, recipients, messageData?.email_subject || `New message from ${providerAccount.account.title}`);

        }

        if (message.type === ChatMessageType.SMS) {

          const recipientsPhones = recipients.filter((account) => account.phone !== null).map((account) => account.phone);

          const sms = recipientsPhones.map((phone) => ({
            from: providerAccount.account.slug.toUpperCase(),
            to: `+30${phone}`,
            body: message.content,
          }));

          await this.smsService.sendBulkSms(sms);
        }
      }

      return message;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async createClientMessage(chat_uuid: string, createClientChatMessageDto: CreateClientChatMessageDto) {
    try {

      const { content, type, sender_uuid } = createClientChatMessageDto;

      if (type !== ChatMessageType.MESSAGE && type !== ChatMessageType.DOCUMENT) {
        throw new BadRequestException('Invalid message type');
      }

      const message = await this.createMessage(chat_uuid, {
        content,
        type,
      }, sender_uuid);

      return message;

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async createLandingPageMessage(createLandingPageMessageDto: CreateLandingPageMessageDto) {
    try {

      const { first_name, last_name, email, phone, content, provider_uuid } = createLandingPageMessageDto;

      let clientAccount = await this.prisma.account.findFirst({
        where: {
          OR: [
            { email },
            { phone },
          ],
        },
      });

      if (!clientAccount) {

        const newUser = await this.prisma.user.create({
          data: {
            email,
            phone,
            password: '',
            accounts: {
              create: {
                first_name,
                last_name,
                email,
                phone,
                account_type: AccountType.CUSTOMER,
              },
            }
          },
          include: {
            accounts: true,
          },
        });

        clientAccount = newUser.accounts[0];

      }

      let existingChat = await this.getOrCreateClientChat({
        client_uuid: clientAccount.uuid,
        provider_uuid: provider_uuid,
      });

      const newMessage = await this.createMessage(existingChat.uuid, {
        content: content,
        type: ChatMessageType.MESSAGE,
      }, clientAccount.uuid);

      const providerAccount = existingChat.participants.find((p) => p.account_uuid === provider_uuid).account;

      const chatMessageData = ChatMessageUtils.buildChatMessageData(
        {
          content,
          provider: providerAccount,
          recipient: clientAccount,
        }
      );

      await this.chatMessageService.sendClientMessageConfirmation(chatMessageData, 'Message received');

      return newMessage;

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async findMessages(chat_uuid: string, query: ChatMessageQueryType, account_uuid: string) {
    try {
      const { page = 1, limit = 50 } = query;

      const chat = await this.prisma.chat.findUnique({
        where: { uuid: chat_uuid },
        include: {
          participants: true,
        },
      });

      if (!chat) {
        throw new NotFoundException('Chat not found');
      }

      const isParticipant = chat.participants.some(
        (p) => p.account_uuid === account_uuid
      );

      if (!isParticipant) {
        throw new ForbiddenException('You are not a participant in this chat');
      }

      const [messages, total] = await Promise.all([
        this.prisma.chatMessage.findMany({
          where: { chat_uuid },
          include: {
            sender: {
              include: {
                logo: true,
              },
            },
            documents: true,
          },
          orderBy: { created_at: 'desc' },
          skip: (page - 1) * limit,
          take: limit,
        }),
        this.prisma.chatMessage.count({ where: { chat_uuid } }),
      ]);

      const total_pages = Math.ceil(total / limit);
      const has_next = page < total_pages;
      const has_prev = page > 1;

      return {
        data: messages,
        pagination: {
          total,
          page,
          limit,
          total_pages,
          has_next,
          has_prev,
        },
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async updateParticipant(chat_uuid: string, updateParticipantDto: UpdateChatParticipantDto, account_uuid: string) {
    try {
      const participant = await this.prisma.chatParticipant.findFirst({
        where: {
          chat_uuid,
          account_uuid,
        },
      });

      if (!participant) {
        throw new NotFoundException('Participant not found');
      }

      const updatedParticipant = await this.prisma.chatParticipant.update({
        where: { uuid: participant.uuid },
        data: {
          ...updateParticipantDto,
          last_read_at: updateParticipantDto.last_read_at ? new Date(updateParticipantDto.last_read_at) : undefined,
        }
      });

      return updatedParticipant;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async addParticipant(chat_uuid: string, participant_uuid: string, account_uuid: string) {
    try {
      const chat = await this.prisma.chat.findUnique({
        where: { uuid: chat_uuid },
        include: {
          participants: true,
        },
      });

      if (!chat) {
        throw new NotFoundException('Chat not found');
      }

      const currentParticipant = chat.participants.find(
        (p) => p.account_uuid === account_uuid
      );

      if (!currentParticipant || currentParticipant.role !== ChatParticipantRole.OWNER) {
        throw new ForbiddenException('Only chat owner can add participants');
      }

      const existingParticipant = chat.participants.find(
        (p) => p.account_uuid === participant_uuid
      );

      if (existingParticipant) {
        throw new BadRequestException('User is already a participant');
      }

      const newParticipant = await this.prisma.chatParticipant.create({
        data: {
          chat_uuid,
          account_uuid: participant_uuid,
          role: ChatParticipantRole.MEMBER,
        },
        include: {
          account: true,
          customer: true,
        },
      });

      return newParticipant;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async removeParticipant(chat_uuid: string, participant_uuid: string, account_uuid: string) {
    try {
      const chat = await this.prisma.chat.findUnique({
        where: { uuid: chat_uuid },
        include: {
          participants: true,
        },
      });

      if (!chat) {
        throw new NotFoundException('Chat not found');
      }

      const currentParticipant = chat.participants.find(
        (p) => p.account_uuid === account_uuid
      );

      if (!currentParticipant || currentParticipant.role !== ChatParticipantRole.OWNER) {
        throw new ForbiddenException('Only chat owner can remove participants');
      }

      const participantToRemove = chat.participants.find(
        (p) => p.account_uuid === participant_uuid
      );

      if (!participantToRemove) {
        throw new NotFoundException('Participant not found');
      }

      if (participantToRemove.role === ChatParticipantRole.OWNER) {
        throw new BadRequestException('Cannot remove chat owner');
      }

      await this.prisma.chatParticipant.delete({
        where: { uuid: participantToRemove.uuid },
      });

      return { message: 'Participant removed successfully' };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }


  async markMessageAsRead(message_uuid: string, account_uuid: string) {
    try {
      const message = await this.prisma.chatMessage.findUnique({
        where: { uuid: message_uuid },
        include: {
          chat: {
            include: {
              participants: true,
            },
          },
        },
      });

      if (!message) {
        throw new NotFoundException('Message not found');
      }

      const isParticipant = message.chat.participants.some(
        (p) => p.account_uuid === account_uuid
      );

      if (!isParticipant) {
        throw new ForbiddenException('You are not a participant in this chat');
      }

      const updatedMessage = await this.prisma.chatMessage.update({
        where: { uuid: message_uuid },
        data: { status: ChatMessageStatus.READ },
      });

      return updatedMessage;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async getUnreadCount(account_uuid: string) {
    try {
      const chats = await this.prisma.chat.findMany({
        where: {
          participants: {
            some: {
              account_uuid,
            },
          },
        },
        include: {
          participants: {
            where: {
              account_uuid,
            },
          },
          messages: {
            where: {
              sender_uuid: { not: account_uuid },
              status: { not: ChatMessageStatus.READ },
            },
          },
        },
      });

      const unreadCount = chats.reduce((total, chat) => {
        const participant = chat.participants[0];
        const unreadMessages = chat.messages.filter((msg) => {
          if (!participant.last_read_at) return true;
          return new Date(msg.created_at) > new Date(participant.last_read_at);
        });
        return total + unreadMessages.length;
      }, 0);

      return { unread_count: unreadCount };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async uploadDocuments(chat_uuid: string, account_uuid: string, files: Express.Multer.File[]) {

    try {

      const chatMessage = await this.createMessage(chat_uuid, { content: '', type: ChatMessageType.DOCUMENT }, account_uuid);

      if (!files || files.length === 0) {
        throw new BadRequestException('No files provided');
      }

      const validFiles = files.filter(file => file && file.buffer && file.originalname);
      if (validFiles.length === 0) {
        throw new BadRequestException('No valid files provided');
      }

      await this.documentsService.createMultiple({
        files: validFiles,
        account_uuid,
        chat_message_uuid: chatMessage.uuid,
        type: DocumentType.CHAT_MESSAGE_DOCUMENT
      });

      return chatMessage;

    } catch (error) {
      throw new BadRequestException(`Failed to upload documents: ${error.message}`);
    }
  }

  async deleteDocument(document_uuid: string, account_uuid: string) {
    try {

      const document = await this.prisma.document.findUnique({
        where: { uuid: document_uuid, account_uuid },
      });

      if (!document) {
        throw new NotFoundException('Document not found');
      }

      const chatMessage = await this.prisma.chatMessage.findUnique({
        where: { uuid: document.chat_message_uuid, sender_uuid: account_uuid },
        include: {
          documents: true,
        },
      });

      if (!chatMessage) {
        throw new NotFoundException('Chat message not found');
      }

      if (chatMessage.documents.length === 1) {
        await this.deleteMessage(chatMessage.uuid, account_uuid);
      } else if (chatMessage.documents.length > 1) {
        await this.documentsService.remove(document.uuid, account_uuid);
      } else {
        throw new BadRequestException('Chat message has no documents');
      }

      return { message: 'Document deleted successfully' };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }


}
