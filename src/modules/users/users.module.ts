import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { PrismaModule } from '@/core/databases/prisma/prisma.module';
import { AccountModule } from '../account/account.module';
@Module({
  imports: [PrismaModule, AccountModule],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule { }
