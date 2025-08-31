import { Injectable, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class CacheService {

    private readonly ttlSeconds: number;

    constructor(@Inject('REDIS_CLIENT') private readonly redisClient: Redis,
        private readonly configService: ConfigService,
    ) {

        this.ttlSeconds = this.configService.get('CACHE_TTL_SECONDS') || 60 * 60 * 10;
    }

    async setCache<T = any>(key: string, value: T, ttlSeconds: number = this.ttlSeconds): Promise<void> {
        await this.redisClient.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    }

    async getCache<T = any>(key: string): Promise<T | null> {
        const data = await this.redisClient.get(key);
        return data ? JSON.parse(data) : null;
    }

    async deleteCache(key: string): Promise<void> {
        await this.redisClient.del(key);
    }
}
