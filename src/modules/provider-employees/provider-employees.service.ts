import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { CreateProviderEmployeeDto } from './dto/create-provider-employee.dto';
import { UpdateProviderEmployeeDto } from './dto/update-provider-employee.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { AccountType, DocumentType } from 'generated/prisma';
import { ProviderEmployeeQueryType } from './dto/provider-employee-query.schema';
import { DocumentsService } from '../documents/documents.service';

@Injectable()
export class ProviderEmployeesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly documentsService: DocumentsService,
  ) { }

  async create(account_uuid: string, createProviderEmployeeDto: CreateProviderEmployeeDto) {

    try {

      const { role, active, ...accountData } = createProviderEmployeeDto;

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
          active,
        }
      });

      return providerEmployee;

    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async findAll(provider_uuid: string, query: ProviderEmployeeQueryType) {
    try {
      const { page, limit, search, order_by, order_direction } = query;
      const skip = (page - 1) * limit;

      const where: any = {
        provider_uuid,
      };

      if (search) {
        where.OR = [
          {
            employee: {
              OR: [
                { first_name: { contains: search, mode: 'insensitive' } },
                { last_name: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
                { phone: { contains: search, mode: 'insensitive' } },
              ],
            },
          },
        ];
      }

      let orderBy: any;

      if (!order_by || !order_direction) {
        orderBy = { created_at: 'desc' };
      } else if (order_by === 'created_at') {
        orderBy = { created_at: order_direction };
      } else if (['bookings_count', 'bookings_amount'].includes(order_by)) {
        orderBy = { created_at: 'desc' };
      } else {
        orderBy = { employee: { [order_by]: order_direction } };
      }

      const [employees, total] = await Promise.all([
        this.prisma.providerEmployee.findMany({
          where,
          include: {
            employee: true,
            bookings: true,
            assigned_services: true,
          },
          skip,
          take: limit,
          orderBy,
        }),
        this.prisma.providerEmployee.count({ where }),
      ]);

      const employeesWithStats = employees.map(employee => ({
        ...employee,
        bookings_count: employee.bookings?.length || 0,
        bookings_amount: employee.bookings?.reduce((sum, booking) => sum + (booking.price || 0), 0) || 0,
      }));

      if (order_by === 'bookings_amount' && order_direction) {
        employeesWithStats.sort((a, b) => {
          const aAmount = a.bookings_amount || 0;
          const bAmount = b.bookings_amount || 0;
          return order_direction === 'asc' ? aAmount - bAmount : bAmount - aAmount;
        });
      }

      if (order_by === 'bookings_count' && order_direction) {
        employeesWithStats.sort((a, b) => {
          const aCount = a.bookings_count || 0;
          const bCount = b.bookings_count || 0;
          return order_direction === 'asc' ? aCount - bCount : bCount - aCount;
        });
      }

      const total_pages = Math.ceil(total / limit);
      const has_next = page < total_pages;
      const has_prev = page > 1;

      return {
        data: employeesWithStats,
        pagination: {
          total,
          page,
          limit,
          total_pages,
          has_next,
          has_prev,
        },
      };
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
          employee: {
            include: {
              logo: true,
            },
          },
          assigned_services: {
            include: {
              service: true,
            },
          },
          bookings: {
            include: {
              service: true,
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

      const bookings_count = employee.bookings?.length || 0;
      const bookings_amount = employee.bookings?.reduce((sum, booking) => sum + (booking.price || 0), 0) || 0;

      return {
        ...employee,
        bookings_count,
        bookings_amount,
      };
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
        include: {
          employee: {
            include: {
              logo: true,
            },
          },
        },
      });

      if (!existingEmployee) {
        throw new NotFoundException('Provider employee not found');
      }

      if (existingEmployee.employee.logo_uuid) {
        await this.documentsService.remove(existingEmployee.employee.logo_uuid, existingEmployee.employee.uuid);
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

  async addEmployeeLogo(employee_uuid: string, account_uuid: string, file: Express.Multer.File) {

    try {

      const providerEmployee = await this.prisma.providerEmployee.findFirst({
        where: {
          uuid: employee_uuid,
          provider_uuid: account_uuid,
        },
      });

      if (!providerEmployee) {
        throw new NotFoundException('Provider employee not found');
      }

      const employeeAccount = await this.prisma.account.findUnique({
        where: { uuid: providerEmployee.employee_uuid },
        select: { logo_uuid: true },
      });

      if (!employeeAccount) {
        throw new NotFoundException('Employee account not found');
      }

      if (employeeAccount.logo_uuid) {
        await this.documentsService.remove(employeeAccount.logo_uuid, providerEmployee.employee_uuid);
      }

      const document = await this.documentsService.create({
        file,
        account_uuid: providerEmployee.employee_uuid,
        type: DocumentType.LOGO
      });

      await this.prisma.account.update({
        where: { uuid: providerEmployee.employee_uuid },
        data: { logo_uuid: document.uuid },
      });

      return providerEmployee;
    } catch (error) {
      throw new BadRequestException('Failed to add employee logo');
    }
  }

  async removeEmployeeLogo(employee_uuid: string, account_uuid: string) {

    try {

      const providerEmployee = await this.prisma.providerEmployee.findFirst({
        where: {
          uuid: employee_uuid,
          provider_uuid: account_uuid,
        },
      });

      if (!providerEmployee) {
        throw new NotFoundException('Provider employee not found');
      }

      const employeeAccount = await this.prisma.account.findUnique({
        where: { uuid: providerEmployee.employee_uuid },
        select: { logo_uuid: true },
      });

      if (!employeeAccount) {
        throw new NotFoundException('Employee account not found');
      }

      if (employeeAccount.logo_uuid) {
        await this.documentsService.remove(employeeAccount.logo_uuid, providerEmployee.employee_uuid);
      }

      await this.prisma.account.update({
        where: { uuid: providerEmployee.employee_uuid },
        data: { logo_uuid: null }
      });

      return providerEmployee;
    } catch (error) {
      throw new BadRequestException('Failed to remove employee logo');
    }
  }
}
