import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateFeatureFlagDto } from './dto/create-feature-flag.dto';
import { UpdateFeatureFlagDto } from './dto/update-feature-flag.dto';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { FeatureFlagQueryType } from './dto/feature-flag-query.schema';

@Injectable()
export class FeatureFlagsService {
  constructor(private readonly prisma: PrismaService) { }

  async create(createFeatureFlagDto: CreateFeatureFlagDto) {
    try {
      const existing = await this.prisma.featureFlag.findUnique({
        where: { key: createFeatureFlagDto.key },
      });

      if (existing) {
        throw new BadRequestException('Feature flag with this key already exists');
      }

      const featureFlag = await this.prisma.featureFlag.create({
        data: {
          key: createFeatureFlagDto.key,
          name: createFeatureFlagDto.name,
          description: createFeatureFlagDto.description,
          enabled: createFeatureFlagDto.enabled ?? true,
          maintenance: createFeatureFlagDto.maintenance ?? false,
          message: createFeatureFlagDto.message,
          start_date_time: createFeatureFlagDto.start_date_time ? new Date(createFeatureFlagDto.start_date_time) : null,
          end_date_time: createFeatureFlagDto.end_date_time ? new Date(createFeatureFlagDto.end_date_time) : null,
          metadata: createFeatureFlagDto.metadata,
          roles: createFeatureFlagDto.roles,
        },
      });

      return featureFlag;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  async findAll(query: FeatureFlagQueryType) {
    try {
      const { page, limit, search, enabled, maintenance, order_by, order_direction } = query;
      const skip = (page - 1) * limit;

      const where: any = {};

      if (search) {
        where.OR = [
          { key: { contains: search, mode: 'insensitive' } },
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ];
      }

      if (enabled !== undefined) {
        where.enabled = enabled;
      }

      if (maintenance !== undefined) {
        where.maintenance = maintenance;
      }

      const orderBy = order_direction === 'asc' ? 'asc' : 'desc';
      const orderByField = order_by || 'created_at';

      const [featureFlags, total] = await Promise.all([
        this.prisma.featureFlag.findMany({
          where,
          orderBy: { [orderByField]: orderBy },
          skip,
          take: limit,
        }),
        this.prisma.featureFlag.count({ where }),
      ]);

      const total_pages = Math.ceil(total / limit);
      const has_next = page < total_pages;
      const has_prev = page > 1;

      return {
        data: featureFlags,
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

  async findOne(uuid: string) {
    try {
      const featureFlag = await this.prisma.featureFlag.findUnique({
        where: { uuid },
      });

      if (!featureFlag) {
        throw new NotFoundException('Feature flag not found');
      }

      return featureFlag;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  async update(uuid: string, updateFeatureFlagDto: UpdateFeatureFlagDto) {
    try {
      const existing = await this.prisma.featureFlag.findUnique({
        where: { uuid },
      });

      if (!existing) {
        throw new NotFoundException('Feature flag not found');
      }

      if (updateFeatureFlagDto.key && updateFeatureFlagDto.key !== existing.key) {
        const keyExists = await this.prisma.featureFlag.findUnique({
          where: { key: updateFeatureFlagDto.key },
        });

        if (keyExists) {
          throw new BadRequestException('Feature flag with this key already exists');
        }
      }

      const updateData: any = {};

      if (updateFeatureFlagDto.key !== undefined) updateData.key = updateFeatureFlagDto.key;
      if (updateFeatureFlagDto.name !== undefined) updateData.name = updateFeatureFlagDto.name;
      if (updateFeatureFlagDto.description !== undefined) updateData.description = updateFeatureFlagDto.description;
      if (updateFeatureFlagDto.enabled !== undefined) updateData.enabled = updateFeatureFlagDto.enabled;
      if (updateFeatureFlagDto.maintenance !== undefined) updateData.maintenance = updateFeatureFlagDto.maintenance;
      if (updateFeatureFlagDto.message !== undefined) updateData.message = updateFeatureFlagDto.message;
      if (updateFeatureFlagDto.start_date_time !== undefined) {
        updateData.start_date_time = updateFeatureFlagDto.start_date_time ? new Date(updateFeatureFlagDto.start_date_time) : null;
      }
      if (updateFeatureFlagDto.end_date_time !== undefined) {
        updateData.end_date_time = updateFeatureFlagDto.end_date_time ? new Date(updateFeatureFlagDto.end_date_time) : null;
      }
      if (updateFeatureFlagDto.metadata !== undefined) updateData.metadata = updateFeatureFlagDto.metadata;
      if (updateFeatureFlagDto.roles !== undefined) updateData.roles = updateFeatureFlagDto.roles;

      const featureFlag = await this.prisma.featureFlag.update({
        where: { uuid },
        data: updateData,
      });

      return featureFlag;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  async remove(uuid: string) {
    try {
      const featureFlag = await this.prisma.featureFlag.findUnique({
        where: { uuid },
      });

      if (!featureFlag) {
        throw new NotFoundException('Feature flag not found');
      }

      await this.prisma.featureFlag.delete({
        where: { uuid },
      });

      return { message: 'Feature flag deleted successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  async findGrouped() {
    try {
      const featureFlags = await this.prisma.featureFlag.findMany({
        orderBy: { created_at: 'desc' },
      });

      const grouped = featureFlags.reduce((acc, flag) => {
        acc[flag.key] = flag;
        return acc;
      }, {} as Record<string, any>);

      return grouped;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
