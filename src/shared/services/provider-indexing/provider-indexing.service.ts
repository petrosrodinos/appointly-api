import { PineconeIndexes } from "@/integrations/storage/pinecone/interfaces/pinecone.interfaces";
import { PineconeService } from "@/integrations/storage/pinecone/pinecone.service";
import { PrismaService } from "@/core/databases/prisma/prisma.service";
import { BadRequestException, Injectable } from "@nestjs/common";
import { AccountType } from "generated/prisma/client";

@Injectable()
export class ProviderIndexingService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly pineconeService: PineconeService
    ) { }

    public async upsertProvidersInfo(account_uuid?: string) {

        let where = {
            account_type: AccountType.PROVIDER,
            active: true,
            archived: false,
            ...(account_uuid && { uuid: account_uuid }),
        };

        const accounts = await this.prisma.account.findMany({
            where,
            include: {
                services: {
                    where: {
                        visible: true,
                    },
                },
                oppening_hours: {
                    where: {
                        enabled: true,
                    }
                },
                closure_periods: {
                    where: {
                        enabled: true,
                    }
                },
                faqs: true,
            }
        });

        if (accounts.length === 0) {
            return;
        }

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

    async removeProviderIndexing(account_uuid: string) {

        try {

            await this.pineconeService.deleteDocument({
                index_name: PineconeIndexes.PROVIDER_INFO,
                id: account_uuid,
            });

        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }



}