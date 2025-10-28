import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { AiIntegrationService } from '@/integrations/ai/ai.service';
import { BadRequestException, Injectable } from '@nestjs/common';
import { Account, ChatMessage } from 'generated/prisma';
import { ChatUtils } from '../utils/chat.utils';

@Injectable()
export class AiChatService {

    constructor(
        private readonly aiService: AiIntegrationService,
        private readonly prisma: PrismaService) { }

    async generateResponse(provider_uuid: string, client: Account, messages: ChatMessage[], prompt: string) {
        try {

            const provider = await this.prisma.account.findUnique({
                where: { uuid: provider_uuid },
                include: {
                    services: true,
                    oppening_hours: true,
                    closure_periods: true,
                }
            });

            if (!provider) {
                throw new BadRequestException('Provider not found');
            }

            const systemPrompt = ChatUtils.buildChatPrompt(provider, client, messages);

            const response = await this.aiService.generateText({
                prompt: prompt,
                system: systemPrompt,
            });
            return response;

        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }

}