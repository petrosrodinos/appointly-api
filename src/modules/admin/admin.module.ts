import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { ProviderIndexingModule } from '@/shared/services/provider-indexing/provider-indexing.module';

@Module({
  imports: [ProviderIndexingModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule { }
