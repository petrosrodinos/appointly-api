import { Module, Global, Logger } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Global()
@Module({
    imports: [ConfigModule],
    providers: [
        {
            provide: 'REDIS_CLIENT',
            useFactory: async (configService: ConfigService) => {
                const logger = new Logger('RedisModule');

                let redisUrl = configService.get<string>('REDIS_URL');

                if (!redisUrl) {
                    logger.debug('REDIS_URL is not set. Redis client will not be initialized.');
                    return null;
                }

                redisUrl = redisUrl + '?family=0';

                let retryCount = 0;
                const MAX_RETRIES = 5;

                const redis = new Redis(redisUrl, {
                    maxRetriesPerRequest: 1, // Prevents flooding requests
                    reconnectOnError: () => false, // Don't reconnect on command errors
                    retryStrategy: (times) => {
                        retryCount++;
                        logger.warn(`Redis reconnect attempt #${retryCount}`);

                        if (retryCount > MAX_RETRIES) {
                            logger.error('Max Redis retry attempts reached. Giving up.');
                            return null; // Stop retrying
                        }

                        // Exponential backoff: 1s, 2s, 4s, 8s...
                        return Math.min(times * 1000, 8000);
                    },
                });

                redis.on('connect', () => logger.debug('Redis connected successfully.'));
                redis.on('error', (err) => logger.error('Redis connection error', err));

                return redis;
            },
            inject: [ConfigService],
        },
    ],
    exports: ['REDIS_CLIENT'],
})
export class RedisModule { }
