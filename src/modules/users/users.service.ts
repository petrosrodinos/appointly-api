import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { UserQueryType, UserRemoveManyType } from './dto/user-query.schema';
import { AuthRole } from 'generated/prisma';
import { AccountService } from '../account/account.service';

@Injectable()
export class UsersService {

  constructor(
    private readonly prisma: PrismaService,
    private readonly accountService: AccountService,
  ) { }

  create(createUserDto: CreateUserDto) {
    try {

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async findAll(query: UserQueryType) {
    try {
      const { page, limit, search, order_by, order_direction, email_verified, phone_verified, account_type, country, city, address, active, verified, archived } = query;
      const skip = (page - 1) * limit;

      const where: any = {};
      const accountWhere: any = {};

      if (search) {
        where.OR = [
          { email: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search, mode: 'insensitive' } },
          {
            accounts: {
              some: {
                OR: [
                  { first_name: { contains: search, mode: 'insensitive' } },
                  { last_name: { contains: search, mode: 'insensitive' } },
                  { email: { contains: search, mode: 'insensitive' } },
                  { phone: { contains: search, mode: 'insensitive' } },
                ],
              },
            },
          },
        ];
      }

      if (email_verified !== undefined) {
        where.email_verified = email_verified;
      }

      if (phone_verified !== undefined) {
        where.phone_verified = phone_verified;
      }

      if (account_type !== undefined) {
        accountWhere.account_type = account_type;
      }

      if (country !== undefined && country !== null && country !== '') {
        accountWhere.country = country;
      }

      if (city !== undefined && city !== null && city !== '') {
        accountWhere.city = { contains: city, mode: 'insensitive' };
      }

      if (address !== undefined && address !== null && address !== '') {
        accountWhere.address = { contains: address, mode: 'insensitive' };
      }

      if (active !== undefined) {
        accountWhere.active = active;
      }

      if (verified !== undefined) {
        accountWhere.verified = verified;
      }

      if (archived !== undefined) {
        accountWhere.archived = archived;
      }

      if (Object.keys(accountWhere).length > 0) {
        where.accounts = {
          some: accountWhere,
        };
      }

      const [users, total] = await Promise.all([
        this.prisma.user.findMany({
          where,
          include: {
            accounts: {
              where: Object.keys(accountWhere).length > 0 ? accountWhere : undefined,
            },
          },
          skip,
          take: limit,
          orderBy: {
            [order_by]: order_direction,
          },
        }),
        this.prisma.user.count({ where }),
      ]);

      users.forEach(user => {
        delete user.password;
      });

      const total_pages = Math.ceil(total / limit);
      const has_next = page < total_pages;
      const has_prev = page > 1;

      return {
        data: users,
        pagination: {
          page,
          limit,
          total,
          total_pages,
          has_next,
          has_prev,
        },
      };

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async findOne(uuid: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: {
          uuid,
        },
        include: {
          accounts: {
            include: {
              services: true,
              logo: true,
              _count: {
                select: {
                  provider_customers: true,
                  provider_bookings: true,
                },
              },
            },
          }
        },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      delete user.password;

      return user;

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  update(uuid: string, updateUserDto: UpdateUserDto) {
    return `This action updates a #${uuid} user`;
  }

  async remove(uuid: string) {

    try {

      const user = await this.prisma.user.findUnique({
        where: {
          uuid,
        },
        include: {
          accounts: true
        },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      if (user.role === AuthRole.ADMIN || user.role === AuthRole.SUPER_ADMIN) {
        throw new BadRequestException('Cannot delete admin user');
      }

      await Promise.all(user.accounts.map(async (account) => {
        await this.accountService.remove(account.uuid);
      }));

      await this.prisma.user.delete({
        where: {
          uuid,
        },
      });


      return { message: 'User deleted successfully' };

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async removeMany(payload: UserRemoveManyType) {

    try {
      await Promise.all(payload.uuids.map(async (uuid) => {
        await this.remove(uuid);
      }));

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
