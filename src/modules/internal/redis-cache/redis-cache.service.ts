import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreateRedisCacheDto } from './dto/create-redis-cache.dto';
import { UpdateRedisCacheDto } from './dto/update-redis-cache.dto';
import { CacheService } from '@/shared/services/cache/cache.service';

@Injectable()
export class RedisCacheService {

  constructor(
    private readonly cacheService: CacheService,
  ) { }

  async create(createRedisCacheDto: CreateRedisCacheDto) {

    try {

      await this.cacheService.setCache(createRedisCacheDto.key, createRedisCacheDto.value, 60 * 60);

    } catch (error) {
      throw new InternalServerErrorException('Failed to create redis cache');
    }

    return createRedisCacheDto;
  }

  findAll() {
    return `This action returns all redisCache`;
  }

  async findOne(key: string) {

    try {

      const foundKey = await this.cacheService.getCache(key);

      if (!foundKey) {
        return "{}";
      }

      return foundKey;

    } catch (error) {
      throw new InternalServerErrorException('Failed to get redis cache');
    }
  }

  update(id: number, updateRedisCacheDto: UpdateRedisCacheDto) {
    return `This action updates a #${id} redisCache`;
  }

  remove(id: number) {
    return `This action removes a #${id} redisCache`;
  }
}
