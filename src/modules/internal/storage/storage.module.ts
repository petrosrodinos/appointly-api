import { Module } from '@nestjs/common';
import { StorageController } from './storage.controller';
import { GcsIntegrationModule } from '@/integrations/storage/gcs/gcs.module';

@Module({
    imports: [GcsIntegrationModule],
    controllers: [StorageController],
})
export class StorageModule { }

