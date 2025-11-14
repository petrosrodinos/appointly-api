import { PineconeIndexes } from "@/integrations/storage/pinecone/interfaces/pinecone.interfaces";
import { PineconeService } from "@/integrations/storage/pinecone/pinecone.service";
import { PrismaService } from "@/core/databases/prisma/prisma.service";
import { Injectable } from "@nestjs/common";
import { AccountType } from "generated/prisma/client";

@Injectable()
export class ProviderInfoService {
    constructor(private readonly prisma: PrismaService,
        private readonly pineconeService: PineconeService
    ) { }

    public async upsertProvidersInfo() {

        const accounts = await this.prisma.account.findMany({
            where: {
                account_type: AccountType.PROVIDER,
                active: true,
                archived: false,
            },
            include: {
                services: {
                    where: {
                        visible: true,
                    },
                },
                oppening_hours: true,
                closure_periods: true,
                faqs: true,
            }
        });

        const results = await Promise.allSettled(
            accounts.map(async (account) => {
                const upsertData = {
                    index_name: PineconeIndexes.PROVIDER_INFO,
                    id: account.uuid,
                    text: JSON.stringify(account),
                    metadata: {
                        account_uuid: account.uuid,
                        type: AccountType.PROVIDER,
                        text: JSON.stringify(account),
                    },
                };
                return this.pineconeService.upsertDocument(upsertData);
            })
        );

        for (const result of results) {
            if (result.status === 'rejected') {
                console.error('Failed to upsert pinecone index for account:', result.reason);
            }
        }
    }



}