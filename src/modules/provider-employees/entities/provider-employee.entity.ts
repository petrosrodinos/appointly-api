import { Account, EmployeeRole } from "@/generated/prisma";

export class ProviderEmployee {
    id: number;
    uuid: string;
    provider_uuid: string;
    employee_uuid: string;
    role: EmployeeRole;
    active: boolean;
    employee: Account;
    created_at: Date;
    updated_at: Date;
}
