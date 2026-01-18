import { Injectable, UnauthorizedException, ConflictException, BadRequestException, NotFoundException } from '@nestjs/common';
import { RegisterEmailDto } from '../dto/register-email.dto';
import { LoginEmailDto } from '../dto/login-email.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { CreateJwtService } from '@/shared/utils/jwt/jwt.service';
import { AuthRoles } from '../interfaces/auth.interface';
import { WaitlistDto } from '../dto/waitlist.dto';
import { MailService } from '@/integrations/notifications/sendgrid/services/mail.service';
import { EmailConfig } from '@/shared/config/email';
import { ListService } from '@/integrations/notifications/sendgrid/services/list.service';
import { AccountType, AuthRole } from 'generated/prisma';

@Injectable()
export class EmailAuthService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwtService: CreateJwtService,
        private readonly mailService: MailService,
        private readonly listService: ListService,
    ) { }

    async registerWithEmail(dto: RegisterEmailDto) {

        try {

            let user = await this.prisma.user.findUnique({
                where: {
                    email: dto.email,
                },
            });

            const hashedPassword = await bcrypt.hash(dto.password, 10);

            if (user) {

                if (!!user?.password) {
                    throw new ConflictException('User with this email already exists');
                }

                user = await this.prisma.user.update({
                    where: {
                        uuid: user.uuid,
                    },
                    data: {
                        password: hashedPassword,
                    },
                });

            } else {

                user = await this.prisma.user.create({
                    data: {
                        email: dto.email,
                        password: hashedPassword,
                        role: AuthRoles.USER,
                    },
                });

            }

            // const existingAccount = await this.prisma.account.findFirst({
            //     where: {
            //         email: dto.email,
            //         account_type: AccountType.PROVIDER,
            //     },
            // });

            // if (existingAccount) {
            //     throw new ConflictException('Account with this email already exists');
            // }


            const token = await this.jwtService.signToken({
                uuid: user.uuid,
                role: user.role,
            });

            const expires_in = this.jwtService.getExpirationTime(token);

            delete user.password;

            return { access_token: token, expires_in: expires_in, user: user };
        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }

    async loginWithEmail(dto: LoginEmailDto) {

        try {
            const user = await this.prisma.user.findUnique({
                where: {
                    email: dto.email,
                },
                include: {
                    accounts: {
                        where: {
                            account_type: {
                                not: {
                                    in: [AccountType.CUSTOMER],
                                }
                            },
                        },
                        include: {
                            logo: true,
                        },
                    },
                }
            });

            if (!user) {
                throw new UnauthorizedException('Invalid credentials');
            }

            const password_match = await bcrypt.compare(dto.password, user.password);

            if (!password_match) {
                throw new UnauthorizedException('Invalid credentials');
            }

            const token = await this.jwtService.signToken({
                uuid: user.uuid,
                role: user.role,
                account_uuid: user?.accounts?.[0]?.uuid,
            });

            const expires_in = this.jwtService.getExpirationTime(token);

            delete user.password;

            return { access_token: token, expires_in: expires_in, user: user };
        } catch (error) {
            throw new BadRequestException(error.message);
        }

    }

    async refreshAccountToken(account_uuid: string) {

        try {

            const user = await this.prisma.user.findFirst({
                where: {
                    accounts: {
                        some: {
                            uuid: account_uuid
                        }
                    },
                },
                include: {
                    accounts: {
                        include: {
                            logo: true,
                        },
                    },
                },
            });

            if (!user) {
                throw new UnauthorizedException('Invalid credentials');
            }


            const token = await this.jwtService.signToken({
                uuid: user.uuid,
                role: user.role,
                account_uuid: account_uuid,
            });

            const expires_in = this.jwtService.getExpirationTime(token);

            delete user.password;

            return { access_token: token, expires_in: expires_in, user: user };

        } catch (error) {
            throw new BadRequestException('Failed to login to account', error.message);
        }
    }

    async adminLoginToAccount(account_uuid: string) {

        try {

            const user = await this.prisma.user.findFirst({
                where: {
                    accounts: {
                        some: {
                            uuid: account_uuid,
                            account_type: {
                                in: [AccountType.PROVIDER]
                            },
                        }
                    },
                },
                include: {
                    accounts: {
                        include: {
                            logo: true,
                        },
                    },
                },
            });

            if (!user) {
                throw new UnauthorizedException('Invalid credentials');
            }


            const token = await this.jwtService.signToken({
                uuid: user.uuid,
                role: AuthRole.ADMIN,
                account_uuid: account_uuid,
            });

            const expires_in = this.jwtService.getExpirationTime(token);

            delete user.password;
            user.role = AuthRole.ADMIN;

            return { access_token: token, expires_in: expires_in, user: user };

        } catch (error) {
            throw new BadRequestException('Failed to login to account', error.message);
        }
    }

    async waitlist(dto: WaitlistDto) {

        try {
            const existingUser = await this.prisma.user.findUnique({
                where: {
                    email: dto.email,
                },
            });

            if (existingUser) {
                return { message: 'You are already in the waitlist', code: 'WAITLIST_ALREADY_EXISTS' };
            }

            const user = await this.prisma.user.create({
                data: {
                    email: dto.email,
                    password: '',
                    role: AuthRoles.USER,
                },
            });

            await this.mailService.sendEmail({
                to: dto.email,
                from: EmailConfig.email_addresses.confirmation,
                subject: EmailConfig.templates.waitlist.subject,
                template_id: EmailConfig.templates.waitlist.template_id,
            });

            await this.listService.createContact({
                email: dto.email,
                external_id: user.uuid,
                list_id: EmailConfig.lists.waitlist,
            });

            return { message: 'You have been successfully added to the waitlist', code: 'WAITLIST_SUCCESS' };

        } catch (error) {
            throw new BadRequestException('Failed to waitlist user', error.message);
        }
    }

}
