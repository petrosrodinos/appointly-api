import { IsString, IsOptional, IsEnum, IsBoolean, IsObject, IsEmail, IsPhoneNumber, IsNumber, IsPositive, IsNotEmpty } from 'class-validator';
import { AccountType } from 'generated/prisma';
import { MinLength } from 'class-validator';

export class CreateAccountDto {
    @IsNotEmpty()
    @IsString()
    first_name?: string;

    @IsNotEmpty()
    @IsString()
    last_name?: string;

    @IsNotEmpty()
    @IsEmail()
    email: string;

    @IsNotEmpty()
    @IsString()
    phone: string;

    @IsString()
    @IsNotEmpty()
    phone_country_code: string;

    @IsOptional()
    @IsString()
    date_of_birth?: string;

    @IsOptional()
    @IsString()
    gender?: string;

    @IsNotEmpty()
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
    @IsObject()
    metadata?: any;
}


