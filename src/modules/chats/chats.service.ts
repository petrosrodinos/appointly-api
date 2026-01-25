import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../core/databases/prisma/prisma.service';
import { CreateChatDto, CreateChatMessageDto, CreateClientChatMessageDto, CreateLandingPageMessageDto, UpdateChatParticipantDto } from './dto/create-chat.dto';
import { UpdateChatDto } from './dto/update-chat.dto';
import { ChatQueryType, ChatMessageQueryType, ClientChatMessageQueryType } from './dto/chat-query.dto';
import { ChatType, ChatParticipantRole, ChatMessageType, ChatMessageStatus, DocumentType, AccountType, MessageChannel, CreditsUsageType, CreditsUsageContext, Account } from 'generated/prisma';
import { DocumentsService } from '../documents/documents.service';
import { ChatMessageEmailService } from '@/shared/services/email/services/chat-message-email.service';
import { ChatMessageSmsService } from '@/shared/services/sms/services/chat-message-sms.service';
import { AiChatService } from '@/shared/services/ai/services/chat.service';
import { CreditsUsageService } from '../credits-usage/credits-usage.service';
import { CreditsCosts, CreditsEstimationCosts } from '@/shared/config/credits';
import { ChatMessageCallService } from '@/shared/services/call/services/chat-message-call.service';
import { ChatWebsocketService } from '@/core/websocket/domains/chat/chat-websocket.service';

@Injectable()
export class ChatsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly documentsService: DocumentsService,
    private readonly chatMessageSmsService: ChatMessageSmsService,
    private readonly chatMessageEmailService: ChatMessageEmailService,
    private readonly aiChatService: AiChatService,
    private readonly creditsUsageService: CreditsUsageService,
    private readonly chatMessageCallService: ChatMessageCallService,
    private readonly chatWebsocketService: ChatWebsocketService,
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
            type: chatData.type || ChatType.DIRECT,
            participants: chatData.type === ChatType.DIRECT ? {
              every: {
                account_uuid: { in: participant_uuids },
              }
            } : {
              some: {
                account_uuid: { in: participant_uuids },
              }
            }
          }
        },
      });

      if (chatData.type === ChatType.DIRECT && participant) {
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

      const chatsWithReadStatus = chats.map((chat) => {
        const currentParticipant = chat.participants.find(
          (p) => p.account_uuid === account_uuid
        );

        const mostRecentMessage = chat.messages[0];

        let read = true;

        if (mostRecentMessage && mostRecentMessage.sender_uuid !== account_uuid) {
          if (!currentParticipant?.last_read_at) {
            read = false;
          } else {
            read = new Date(mostRecentMessage.created_at) <= new Date(currentParticipant.last_read_at);
          }
        }

        return {
          ...chat,
          read,
        };
      });

      const total_pages = Math.ceil(total / limit);
      const has_next = page < total_pages;
      const has_prev = page > 1;

      return {
        data: chatsWithReadStatus,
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
        where: {
          uuid,
          participants: {
            some: {
              account_uuid: account_uuid,
            },
          },
        },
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

  async getProviderClientChat(query: ClientChatMessageQueryType) {

    try {

      const { provider_uuid, client_uuid, include_messages } = query;

      const chat = await this.prisma.chat.findFirst({
        where: {
          type: ChatType.DIRECT,
          participants: {
            every: {
              account_uuid: { in: [provider_uuid, client_uuid] },
            }
          }
        },
      });

      if (!chat) {
        throw new NotFoundException('Chat not found');
      }

      if (include_messages) {
        return await this.findOne(chat.uuid, client_uuid, {});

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
        where: {
          uuid: chat_uuid, participants: {
            some: {
              account_uuid: account_uuid,
            },
          }
        },
      });

      if (!chat) {
        throw new NotFoundException('Chat not found');
      }


      if (messageData.type === ChatMessageType.EMAIL || messageData.type === ChatMessageType.SMS || messageData.type === ChatMessageType.CALL) {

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

        const usageTypes = {
          [MessageChannel.EMAIL]: CreditsUsageType.EMAIL,
          [MessageChannel.SMS]: CreditsUsageType.SMS,
          [MessageChannel.CALL]: CreditsUsageType.CALL,
        }

        await this.creditsUsageService.useCredits(account_uuid, {
          amount: CreditsCosts[messageData.type] * recipients.length,
          type: usageTypes[messageData.type],
          context: CreditsUsageContext.CHAT,
        });


        if (messageData.type === ChatMessageType.EMAIL) {

          await this.chatMessageEmailService.sendBulkChatEmailMessages({ chat_type: chat.type, message: messageData.content, provider: providerAccount.account, recipients, subject: messageData?.email_subject || `New message from ${providerAccount.account.title}` });
        }

        if (messageData.type === ChatMessageType.SMS) {

          await this.chatMessageSmsService.sendBulkChatSmsMessages({ chat_type: chat.type, message: messageData.content, provider: providerAccount.account, recipients });

        }

        if (messageData.type === ChatMessageType.CALL) {

          const voice = await this.prisma.voices.findFirst({
            where: {
              account_uuid: chat.provider_uuid,
              is_default: true,
            }
          });

          if (!voice) {
            throw new BadRequestException('Default voice not found');
          }


          await this.chatMessageCallService.sendBulkChatCallMessages(
            { voice_id: voice.voice_id, chat_type: chat.type, content: messageData.content, provider: providerAccount.account, recipients }
          );
        }
      }

      const message = await this.prisma.chatMessage.create({
        data: {
          ...messageData,
          chat_uuid,
          sender_uuid: account_uuid,
          type: messageData.type || ChatMessageType.MESSAGE,
          status: ChatMessageStatus.SENT,
        },
        include: {
          sender: {
            include: {
              logo: true,
            },
          },
        },
      });

      await this.prisma.chat.update({
        where: { uuid: chat_uuid },
        data: { updated_at: new Date() },
      });

      this.chatWebsocketService.emitMessage(chat_uuid, {
        chat_uuid,
        message_uuid: message.uuid,
        sender_uuid: account_uuid,
        content: message.content,
        message_type: message.type,
        message: message,
      });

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

      const { first_name, last_name, email, phone, phone_country_code, content, provider_uuid, client_uuid, human_chat_request, confirmation_message_channel } = createLandingPageMessageDto;

      if ((!client_uuid || !provider_uuid) && (!first_name || !last_name || !email || !phone)) {
        throw new BadRequestException('Client UUID or name and email are required');
      }


      let clientAccount: Account | null = null;

      if (client_uuid) {

        clientAccount = await this.prisma.account.findUnique({
          where: { uuid: client_uuid },
        });

        if (!clientAccount) {
          throw new NotFoundException('Client account not found');
        }

      } else {

        const existingUser = await this.prisma.user.findFirst({
          where: {
            OR: [
              { email },
              { phone },
            ],
          },
          include: {
            accounts: {
              where: {
                account_type: {
                  in: [AccountType.CUSTOMER, AccountType.VISITOR],
                },
              },
              include: {
                client_customer: true,
              },
            },
          },
        });


        if (existingUser) {
          if (existingUser?.accounts?.length) {
            const existingCustomerAccount = existingUser.accounts.find((account) => account.client_customer?.provider_uuid === provider_uuid);
            const visitorAccount = existingUser.accounts.find((account) => account.account_type === AccountType.VISITOR);
            if (existingCustomerAccount) {
              clientAccount = existingCustomerAccount;
            } else if (visitorAccount) {
              clientAccount = visitorAccount;
            }
          } else {
            clientAccount = await this.prisma.account.create({
              data: {
                user_uuid: existingUser.uuid,
                first_name,
                last_name,
                email,
                phone,
                phone_country_code,
                account_type: AccountType.VISITOR,
              }
            });
          }
        } else {
          const newUser = await this.prisma.user.create({
            data: {
              email,
              phone,
              password: '',
              phone_country_code,
              accounts: {
                create: {
                  first_name,
                  last_name,
                  email,
                  phone,
                  phone_country_code,
                  account_type: AccountType.VISITOR,
                },
              }
            },
            include: {
              accounts: true,
            },
          });

          clientAccount = newUser.accounts[0];
        }

      }

      let existingChat = await this.getOrCreateClientChat({
        client_uuid: clientAccount.uuid,
        provider_uuid: provider_uuid,
      });

      let newMessage = await this.createMessage(existingChat.uuid, {
        content: content,
        type: ChatMessageType.MESSAGE,
        human_chat_request: human_chat_request,
      }, clientAccount.uuid);

      const providerAccount = existingChat.participants.find((p) => p.account_uuid === provider_uuid).account;

      let chat_agent_enabled = false;

      if (!human_chat_request) {

        try {

          this.chatWebsocketService.emitTyping(existingChat.uuid, providerAccount.uuid);

          setImmediate(async () => {

            setTimeout(async () => {
              newMessage = await this.createMessage(existingChat.uuid, {
                content: 'This is a simulated AI response',
                type: ChatMessageType.AUTO_RESPONSE,
              }, providerAccount.uuid);
              this.chatWebsocketService.emitStopTyping(existingChat.uuid, providerAccount.uuid);

            }, 4000);

            // await this.creditsUsageService.preCheckCredits(providerAccount.uuid, CreditsEstimationCosts.chat);

            // const aiResponse = await this.aiChatService.generateResponse(providerAccount, existingChat.messages, content);

            // newMessage = await this.createMessage(existingChat.uuid, {
            //   content: aiResponse.response,
            //   type: ChatMessageType.AUTO_RESPONSE,
            // }, providerAccount.uuid);

            // chat_agent_enabled = true;

            // setImmediate(async () => {
            //   await this.creditsUsageService.useCredits(providerAccount.uuid, {
            //     amount: aiResponse.usage?.totalCost ?? 0,
            //     tokens: aiResponse.usage?.totalTokens ?? 0,
            //     type: CreditsUsageType.AI,
            //     context: CreditsUsageContext.CHAT,
            //   });
            // });

          });

        } catch (error) {
          chat_agent_enabled = false;
        }
        finally {
        }
      }


      return {
        client: clientAccount,
        message: newMessage,
        chat_agent_enabled,
        human_chat_request,
      };

    } catch (error) {
      console.log(error);
      throw new BadRequestException(error.message);
    }
  }


  async updateParticipant(chat_uuid: string, participant_uuid: string, updateParticipantDto: UpdateChatParticipantDto, account_uuid: string) {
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

      const participantToUpdate = chat.participants.find(
        (p) => p.account_uuid === participant_uuid
      );

      if (!participantToUpdate) {
        throw new NotFoundException('Participant not found');
      }

      const currentParticipant = chat.participants.find(
        (p) => p.account_uuid === account_uuid
      );

      if (!currentParticipant) {
        throw new ForbiddenException('You are not a participant in this chat');
      }

      if (updateParticipantDto.role !== participantToUpdate.role) {
        if (currentParticipant.role !== ChatParticipantRole.OWNER) {
          throw new ForbiddenException('You are not allowed to update participant role');
        }
      }

      const updatedParticipant = await this.prisma.chatParticipant.update({
        where: { uuid: participantToUpdate.uuid },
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

      if (!chat || chat.type === ChatType.DIRECT) {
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
        }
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

      if (!chat || chat.type === ChatType.DIRECT) {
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

      if (participantToRemove.account_uuid === chat.provider_uuid) {
        throw new BadRequestException('Cannot remove chat owner');
      }

      await this.prisma.chatParticipant.delete({
        where: { uuid: participantToRemove.uuid },
      });

      return chat;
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
