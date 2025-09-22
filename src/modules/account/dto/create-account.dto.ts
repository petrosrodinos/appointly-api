import { IsString, IsOptional, IsEnum, IsBoolean, IsObject, IsEmail, IsPhoneNumber } from 'class-validator';
import { AccountType } from 'generated/prisma';
import { MinLength } from 'class-validator';

export class CreateAccountDto {
    @IsOptional()
    @IsString()
    first_name?: string;

    @IsOptional()
    @IsString()
    last_name?: string;

    @IsOptional()
    @IsEmail()
    email?: string;

    @IsOptional()
    @IsString()
    @MinLength(10)
    phone?: string;

    @IsOptional()
    @IsString()
    date_of_birth?: string;

    @IsOptional()
    @IsString()
    gender?: string;

    @IsOptional()
    @IsString()
    slug: string;

    @IsEnum(AccountType)
    account_type: AccountType;

    @IsOptional()
    @IsString()
    category?: string;

    @IsOptional()
    @IsString()
    title?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsString()
    logo?: string;

    @IsOptional()
    @IsString()
    banner?: string;

    @IsOptional()
    @IsString()
    country?: string;

    @IsOptional()
    @IsString()
    city?: string;

    @IsOptional()
    @IsString()
    address?: string;

    @IsOptional()
    @IsString()
    zip_code?: string;

    @IsOptional()
    @IsObject()
    coordinates?: any;

    @IsOptional()
    @IsString()
    timezone?: string;

    @IsOptional()
    @IsBoolean()
    active?: boolean;

    @IsOptional()
    @IsBoolean()
    verified?: boolean;

    @IsOptional()
    @IsBoolean()
    archived?: boolean;
}
