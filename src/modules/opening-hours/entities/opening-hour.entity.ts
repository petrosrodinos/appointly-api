export class OpeningHour {
    id: number;
    uuid: string;
    account_uuid: string;
    day: string;
    open_time: string;
    close_time: string;
    enabled: boolean;
    slots?: number;
    service_uuid?: string;
    created_at: Date;
    updated_at: Date;
}
