import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { CreateProviderEmployeeDto } from './dto/create-provider-employee.dto';
import { UpdateProviderEmployeeDto } from './dto/update-provider-employee.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { AccountType } from 'generated/prisma';

@Injectable()
export class ProviderEmployeesService {
  constructor(private readonly prisma: PrismaService) { }

  async create(account_uuid: string, createProviderEmployeeDto: CreateProviderEmployeeDto) {

    try {

      const { role, ...accountData } = createProviderEmployeeDto;

      let employeeAccount;

      const user = await this.prisma.user.findFirst({
        where: {
          OR: [
            { email: accountData.email },
            { phone: accountData.phone },
          ],
        },
      });

      if (user) {
        employeeAccount = await this.prisma.account.findFirst({
          where: {
            user_uuid: user.uuid,
            account_type: AccountType.EMPLOYEE,
          },
          include: {
            providers: {
              where: {
                provider_uuid: account_uuid,
              },
            },
          },
        });

        if (employeeAccount && employeeAccount?.providers?.length > 0) {
          throw new ConflictException('Employee already exists');
        }

        if (!employeeAccount) {
          employeeAccount = await this.prisma.account.create({
            data: {
              ...accountData,
              user_uuid: user.uuid,
              account_type: AccountType.EMPLOYEE,
              phone_country_code: accountData.phone_country_code,
            },
          });
        }

      } else {

        const newUser = await this.prisma.user.create({
          data: {
            email: accountData.email,
            phone: accountData.phone,
            password: '',
            accounts: {
              create: {
                ...accountData,
                account_type: AccountType.EMPLOYEE,
                phone_country_code: accountData.phone_country_code,
              },
            },
          },
          include: { accounts: true },
        });
        employeeAccount = newUser.accounts[0];
      }

      const providerEmployee = await this.prisma.providerEmployee.create({
        data: {
          provider_uuid: account_uuid,
          employee_uuid: employeeAccount.uuid,
          role,
        }
      });

      return providerEmployee;

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async findAll(provider_uuid: string) {
    try {
      const employees = await this.prisma.providerEmployee.findMany({
        where: {
          provider_uuid,
        },
        include: {
          employee: true,
          bookings: true
        },
        orderBy: {
          created_at: 'desc',
        },
      });

      return employees;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async findOne(uuid: string, account_uuid: string) {
    try {
      const employee = await this.prisma.providerEmployee.findFirst({
        where: {
          uuid,
          provider_uuid: account_uuid,
        },
        include: {
          employee: true,
          assigned_services: {
            include: {
              service: true,
            },
          },
          bookings: {
            include: {
              service: true,
              client: true,
            },
            orderBy: {
              created_at: 'desc',
            },
          },
        },
      });

      if (!employee) {
        throw new NotFoundException('Provider employee not found');
      }

      return employee;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async update(uuid: string, provider_uuid: string, updateProviderEmployeeDto: UpdateProviderEmployeeDto) {
    try {
      const existingEmployee = await this.prisma.providerEmployee.findFirst({
        where: {
          uuid,
          provider_uuid,
        },
      });

      if (!existingEmployee) {
        throw new NotFoundException('Provider employee not found');
      }

      const { role, active, ...accountData } = updateProviderEmployeeDto;

      const updateData: any = {};
      if (role !== undefined) updateData.role = role;
      if (active !== undefined) updateData.active = active;

      const updatedEmployee = await this.prisma.providerEmployee.update({
        where: { uuid },
        data: updateData
      });

      if (accountData && Object.keys(accountData).length > 0) {
        await this.prisma.account.update({
          where: { uuid: existingEmployee.employee_uuid },
          data: accountData,
        });
      }

      return updatedEmployee;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async remove(uuid: string, provider_uuid: string) {
    try {
      const existingEmployee = await this.prisma.providerEmployee.findFirst({
        where: {
          uuid,
          provider_uuid,
        },
      });

      if (!existingEmployee) {
        throw new NotFoundException('Provider employee not found');
      }

      await this.prisma.providerEmployee.delete({
        where: { uuid },
      });

      return { message: 'Provider employee deleted successfully' };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async assignEmployeeServices(account_uuid: string, employee_uuid: string, service_uuids: string[]) {
    try {
      const employee = await this.prisma.providerEmployee.findFirst({
        where: { uuid: employee_uuid, provider_uuid: account_uuid },
      });

      if (!employee) {
        throw new NotFoundException('Provider employee not found');
      }

      await this.prisma.$transaction(async (tx) => {
        const existingServices = await tx.employeeService.findMany({
          where: { employee_uuid },
          select: { service_uuid: true },
        });

        const existingServiceUuids = existingServices.map((es) => es.service_uuid);
        const servicesToDelete = existingServiceUuids.filter(
          (uuid) => !service_uuids.includes(uuid)
        );
        const servicesToCreate = service_uuids.filter(
          (uuid) => !existingServiceUuids.includes(uuid)
        );

        if (servicesToDelete.length > 0) {
          await tx.employeeService.deleteMany({
            where: {
              employee_uuid,
              service_uuid: { in: servicesToDelete },
            },
          });
        }

        if (servicesToCreate.length > 0) {
          await tx.employeeService.createMany({
            data: servicesToCreate.map((service_uuid) => ({
              employee_uuid,
              service_uuid,
            })),
            skipDuplicates: true,
          });
        }
      });

      return { message: 'Employee services assigned successfully' };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
