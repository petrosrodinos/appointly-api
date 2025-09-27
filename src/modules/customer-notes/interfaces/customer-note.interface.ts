import { Account, Customer, Document, NoteType, NoteImportance } from "generated/prisma";

export interface CustomerNote {
    id: number;
    uuid: string;
    provider_uuid: string;
    customer_uuid: string;
    title?: string;
    content: string;
    pinned: boolean;
    private: boolean;
    type: NoteType;
    importance: NoteImportance;
    metadata?: any;
    created_at: Date;
    updated_at: Date;
    provider?: Account;
    customer?: Customer;
    documents?: Document[];
}

export interface CustomerNoteListResponse {
    data: CustomerNote[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        total_pages: number;
        has_next: boolean;
        has_prev: boolean;
    };
}
