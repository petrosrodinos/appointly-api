import { BadRequestException, Injectable, OnModuleInit } from '@nestjs/common';
import { Pinecone, Index } from '@pinecone-database/pinecone';
import { ConfigService } from '@nestjs/config';
import { AiIntegrationService } from '@/integrations/ai/services/ai.service';
import { DeleteDocumentInterface, PineconeIndexes, QueryDocumentInterface, UpsertDocumentInterface } from './interfaces/pinecone.interfaces';

@Injectable()
export class PineconeService implements OnModuleInit {
    private pinecone: Pinecone;
    private indexes: Map<string, Index> = new Map();

    constructor(
        private config: ConfigService,
        private aiIntegrationService: AiIntegrationService,
    ) { }

    async onModuleInit() {
        this.pinecone = new Pinecone({
            apiKey: this.config.get('PINECONE_API_KEY'),
        });

        const defaultIndexes = [
            PineconeIndexes.PROVIDER_INFO,
            PineconeIndexes.UPLOADED_DOCUMENTS,
        ].filter(Boolean);

        for (const indexName of defaultIndexes) {
            this.indexes.set(indexName, this.pinecone.index(indexName));
        }
    }

    private getIndex(index_name: PineconeIndexes): Index {
        const index = this.indexes.get(index_name);
        if (!index) {
            throw new Error(`Pinecone index "${index_name}" is not initialized.`);
        }
        return index;
    }

    async embedText(text: string): Promise<number[]> {
        return await this.aiIntegrationService.embedText(text);
    }

    async upsertDocument(data: UpsertDocumentInterface) {
        try {
            const { index_name, id, text, metadata } = data;
            const index = this.getIndex(index_name);
            const embedding = await this.embedText(text);
            await index.upsert([{ id, values: embedding, metadata }]);
        } catch (error) {
            console.error(error);
            throw new BadRequestException('Failed to upsert document to Pinecone');
        }
    }

    async query(data: QueryDocumentInterface) {
        try {
            const { index_name, text, filter, topK = 10, minScore = 0.05 } = data;
            const index = this.getIndex(index_name);
            const queryEmbedding = await this.embedText(text);
            const res = await index.query({
                vector: queryEmbedding,
                topK: topK,
                includeMetadata: true,
                filter: filter,
            });

            const filtered = (res.matches || []).filter(m => m.score >= minScore);

            return filtered.map((m) => m.metadata);

        } catch (error) {
            console.error(error);
            throw new BadRequestException('Failed to query document from Pinecone');
        }
    }

    async queryMany(data: QueryDocumentInterface[]) {

        try {

            let search_results = [];

            const queries = data.map((query) => this.query(query));

            const results = await Promise.allSettled(queries);

            for (const res of results) {
                if (res.status === 'fulfilled' && res.value) {
                    search_results.push(...res.value);
                } else if (res.status === 'rejected') {
                    console.error('Query failed:', res.reason?.message || res.reason);
                }
            }

            return search_results;

        } catch (error) {
            throw new BadRequestException('Failed to query documents from Pinecone');
        }
    }

    async deleteDocument(data: DeleteDocumentInterface) {
        try {
            const { index_name, id } = data;
            const index = this.getIndex(index_name);
            await index.deleteMany([id]);
        } catch (error) {
            console.error(error);
            throw new BadRequestException('Failed to delete document from Pinecone');
        }
    }

}