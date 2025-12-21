import { PrismaModule } from "@/core/databases/prisma/prisma.module";
import { Module } from "@nestjs/common";
import { ProviderIndexingService } from "./provider-indexing.service";
import { PineconeModule } from '@/integrations/storage/pinecone/pinecone.module';

@Module({
    imports: [PrismaModule, PineconeModule],
    providers: [ProviderIndexingService],
    exports: [ProviderIndexingService],
})
export class ProviderIndexingModule { }