import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { AiIntegrationService } from '@/integrations/ai/services/ai.service';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ChatMessage } from 'generated/prisma';
import { ChatUtils } from '../utils/chat.utils';
import { PineconeService } from '@/core/databases/pinecone/pinecone.service';
import { PineconeIndexes } from '@/core/databases/pinecone/interfaces/pinecone.interfaces';

@Injectable()
export class AiChatService {

    constructor(
        private readonly aiService: AiIntegrationService,
        private readonly prisma: PrismaService,
        private readonly pineconeService: PineconeService) { }

    async generateResponse(provider_uuid: string, messages: ChatMessage[], prompt: string) {
        try {

            const provider = await this.prisma.account.findUnique({
                where: { uuid: provider_uuid },
                // include: {
                //     services: true,
                //     oppening_hours: true,
                //     closure_periods: true,
                // }
            });

            if (!provider) {
                throw new BadRequestException('Provider not found');
            }

            let search_results = [];

            const queries = [
                this.pineconeService.query({
                    index_name: PineconeIndexes.UPLOADED_DOCUMENTS,
                    text: prompt,
                    topK: 10,
                    filter: {
                        account_uuid: { $eq: String(provider_uuid) },
                    },
                }),
                this.pineconeService.query({
                    index_name: PineconeIndexes.PROVIDER_INFO,
                    text: prompt,
                    topK: 10,
                    filter: {
                        account_uuid: { $eq: String(provider_uuid) },
                    },
                }),
            ];

            const results = await Promise.allSettled(queries);

            for (const res of results) {
                if (res.status === 'fulfilled' && res.value) {
                    search_results.push(...res.value);
                } else if (res.status === 'rejected') {
                    console.error('Query failed:', res.reason?.message || res.reason);
                }
            }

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