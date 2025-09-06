import { IsString, IsUUID } from 'class-validator';

export class CreateCustomerDto {

    @IsString()
    @IsUUID()
    client_uuid: string;
}
