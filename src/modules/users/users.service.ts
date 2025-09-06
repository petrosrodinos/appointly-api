import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { AuthRoles } from '../auth/interfaces/auth.interface';
import { AccountTypes } from '../account/interfaces/account.interface';

@Injectable()
export class UsersService {

  constructor(
    private readonly prisma: PrismaService,
  ) { }

  create(createUserDto: CreateUserDto) {
    try {
      return this.prisma.user.create({
        data: {
          email: createUserDto.email,
          phone: createUserDto.phone,
          password: '',
          role: AuthRoles.USER,
          accounts: {
            create: {
              account_type: AccountTypes.CLIENT,
              first_name: createUserDto.first_name,
              last_name: createUserDto.last_name,
              email: createUserDto.email,
              phone: createUserDto.phone,
            },
          },
        },
      });
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  findAll() {
    return this.prisma.user.findMany({
      include: {
        accounts: true,
      },
    });
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }

  removeAll() {
    return this.prisma.user.deleteMany();
  }
}
