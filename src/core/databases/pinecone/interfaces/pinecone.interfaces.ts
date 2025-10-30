export interface UpsertDocumentInterface {
    index_name: PineconeIndexes;
    id: string;
    text: string;
    metadata: any;
}

export interface QueryDocumentInterface {
    index_name: PineconeIndexes;
    text: string;
    topK?: number;
    minScore?: number;
    filter?: any;
}

export interface DeleteDocumentInterface {
    index_name: PineconeIndexes;
    id: string;
}

export const PineconeIndexes = {
    PROVIDER_INFO: 'provider-info',
    UPLOADED_DOCUMENTS: 'uploaded-documents',
} as const;

export type PineconeIndexes = (typeof PineconeIndexes)[keyof typeof PineconeIndexes];