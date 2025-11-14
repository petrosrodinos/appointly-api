import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateCallDto {
    @IsString()
    @IsNotEmpty()
    to: string;

    @IsString()
    @IsOptional()
    from?: string;

    @IsString()
    @IsNotEmpty()
    url: string;
}
