import { Module } from "@nestjs/common";
import { CampaignsService } from "./services/campaigns.service";
import { PrismaModule } from "@/core/databases/prisma/prisma.module";

@Module({
    imports: [PrismaModule],
    providers: [CampaignsService],
    exports: [CampaignsService],
})
export class CampaignsModule { }
