import { PrismaModule } from '@/core/databases/prisma/prisma.module';
import { AiIntegrationModule } from '@/integrations/ai/ai.module';
import { Module } from '@nestjs/common';
import { AiChatService } from './services/chat.service';
import { AiFaqService } from './services/faq.service';
import { PineconeModule } from '@/core/databases/pinecone/pinecone.module';
@Module({
    imports: [AiIntegrationModule, PrismaModule, PineconeModule],
    providers: [AiChatService, AiFaqService],
    exports: [AiChatService, AiFaqService],
})
export class AiServiceModule { }