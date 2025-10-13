import { IsOptional, IsString } from "class-validator";

export class CreateAccountThemeDto {

    @IsString()
    @IsOptional()
    primary: string;

    @IsString()
    @IsOptional()
    secondary: string;

    @IsString()
    @IsOptional()
    background: string;

    @IsString()
    @IsOptional()
    foreground: string;

    @IsString()
    @IsOptional()
    muted: string;

    @IsString()
    @IsOptional()
    accent: string;

    @IsString()
    @IsOptional()
    font_family: string;

    @IsString()
    @IsOptional()
    font_size: string;

    @IsString()
    @IsOptional()
    line_height: string;

    @IsString()
    @IsOptional()
    letter_spacing: string;
}
