import { Injectable } from '@nestjs/common';
import { ProviderIndexingService } from '@/shared/services/provider-indexing/provider-indexing.service';

@Injectable()
export class AdminService {

  constructor(private readonly providerIndexingService: ProviderIndexingService) { }

  async upsertProviderIndexing(query: { account_uuid?: string }) {

    try {

      const { account_uuid } = query;

      await this.providerIndexingService.upsertProvidersInfo(account_uuid);

      return {
        message: 'Provider indexing updated successfully',
      };

    } catch (error) {
      throw error;
    }


  }

  async deleteProviderIndexing(query: { account_uuid: string }) {

    try {

      const { account_uuid } = query;

      await this.providerIndexingService.removeProviderIndexing(account_uuid);

      return {
        message: 'Provider indexing deleted successfully',
      };

    } catch (error) {
      throw error;
    }
  }
}
