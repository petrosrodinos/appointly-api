import { Account, Document } from "generated/prisma";

export interface HelperDocument {
    id: number;
    uuid: string;
    account_uuid: string;
    document_uuid: string;
    raw_text: string;
    vector_store_id: string;
    created_at: Date;
    updated_at: Date;
    account?: Account;
    document?: Document;
}

export interface HelperDocumentWithDocument extends HelperDocument {
    document: Document & {
        account_uuid: string;
        filename: string;
        mimetype: string;
        size: number;
        url: string;
        path: string;
    };
}

export interface HelperDocumentListResponse {
    data: HelperDocument[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        total_pages: number;
        has_next: boolean;
        has_prev: boolean;
    };
}
