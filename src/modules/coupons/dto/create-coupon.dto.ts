import {
    IsOptional,
    IsString,
    IsNumber,
    IsIn,
    IsInt,
    IsArray,
    IsObject,
    ValidateNested,
    IsPositive,
    IsDefined,
    ValidateIf,
    ValidationArguments,
    registerDecorator,
    ValidationOptions,
} from 'class-validator';
import { Type } from 'class-transformer';

function IsOnlyOneDefined(property1: string, property2: string, validationOptions?: ValidationOptions) {
    return function (object: Record<string, any>, propertyName: string) {
        registerDecorator({
            name: 'isOnlyOneDefined',
            target: object.constructor,
            propertyName: propertyName,
            options: validationOptions,
            validator: {
                validate(_: any, args: ValidationArguments) {
                    const obj = args.object as Record<string, any>;
                    const has1 = obj[property1] != null;
                    const has2 = obj[property2] != null;
                    return (has1 && !has2) || (!has1 && has2);
                },
                defaultMessage(args: ValidationArguments) {
                    return `Either "${property1}" or "${property2}" must be provided, but not both.`;
                },
            },
        });
    };
}


export class CreateCouponDto {
    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsInt()
    @IsPositive()
    amount_off?: number;

    @IsOptional()
    @IsNumber()
    @IsPositive()
    percent_off?: number;

    @IsOptional()
    @IsString()
    currency?: string;

    @IsDefined()
    @IsIn(['forever', 'once', 'repeating'])
    duration!: 'forever' | 'once' | 'repeating';

    @IsOptional()
    @IsInt()
    @IsPositive()
    duration_in_months?: number;

    @IsOptional()
    @IsInt()
    @IsPositive()
    max_redemptions?: number;

    @IsOptional()
    @IsInt()
    redeem_by?: number; // Unix timestamp in seconds

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    services_uuids?: string[];

    @IsOptional()
    @IsObject()
    metadata?: Record<string, string>;

    @IsOnlyOneDefined('amount_off', 'percent_off', {
        message: 'You must provide either "amount_off" or "percent_off", but not both.',
    })
    exclusiveCheck!: boolean;
}
