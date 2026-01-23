import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { AiIntegrationService } from '@/integrations/ai/services/ai.service';
import { BadRequestException, Injectable } from '@nestjs/common';
import { Account, ChatMessage } from 'generated/prisma';
import { ChatUtils } from '../utils/chat.utils';
import { PineconeService } from '@/integrations/storage/pinecone/pinecone.service';
import { PineconeIndexes } from '@/integrations/storage/pinecone/interfaces/pinecone.interfaces';

@Injectable()
export class AiChatService {

    constructor(
        private readonly aiService: AiIntegrationService,
        private readonly prisma: PrismaService,
        private readonly pineconeService: PineconeService) { }

    async generateResponse(provider: Account, messages: ChatMessage[], prompt: string) {
        try {

            const queries = [
                {
                    index_name: PineconeIndexes.UPLOADED_DOCUMENTS,
                    text: prompt,
                    topK: 10,
                    filter: {
                        account_uuid: { $eq: String(provider.uuid) },
                    },
                },
                {
                    index_name: PineconeIndexes.PROVIDER_INFO,
                    text: prompt,
                    topK: 10,
                    filter: {
                        account_uuid: { $eq: String(provider.uuid) },
                    },
                }
            ];

            const search_results = await this.pineconeService.queryMany(queries);

            const text = search_results?.length > 0 ? search_results.map((doc) => doc?.text).join('\n') : '';

            const systemPrompt = ChatUtils.buildChatPrompt(provider, text, messages);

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