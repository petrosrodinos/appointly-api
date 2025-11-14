import { PrismaModule } from "@/core/databases/prisma/prisma.module";
import { Module } from "@nestjs/common";
import { ProviderInfoService } from "./provider-info.service";
import { PineconeModule } from '@/integrations/storage/pinecone/pinecone.module';

@Module({
    imports: [PrismaModule, PineconeModule],
    providers: [ProviderInfoService],
    exports: [ProviderInfoService],
})
export class ProviderInfoModule { }