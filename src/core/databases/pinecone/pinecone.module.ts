import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PineconeService } from './pinecone.service';
import { AiIntegrationModule } from '@/integrations/ai/ai.module';

@Module({
  imports: [ConfigModule, AiIntegrationModule],
  providers: [PineconeService],
  exports: [PineconeService],
})
export class PineconeModule { }
