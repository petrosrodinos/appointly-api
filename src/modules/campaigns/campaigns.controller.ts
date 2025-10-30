import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { CampaignsService } from './campaigns.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { CampaignQuerySchema, CampaignQueryType } from './dto/campaign-query.dto';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/shared/pipes/zod.validation.pipe';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { CustomerSegmentQuerySchema, CustomerSegmentQueryType, GenerateCampaignContentQuerySchema, GenerateCampaignContentQueryType } from './dto/campaign-query.schema';

@Controller('campaigns')
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) { }

  @Post()
  @UseGuards(JwtGuard)
  create(@CurrentUser('account_uuid') account_uuid: string, @Body() createCampaignDto: CreateCampaignDto) {
    return this.campaignsService.create(account_uuid, createCampaignDto);
  }

  @Get()
  @UseGuards(JwtGuard)
  findAll(@CurrentUser('account_uuid') account_uuid: string, @Query(new ZodValidationPipe(CampaignQuerySchema)) query: CampaignQueryType) {
    return this.campaignsService.findAll(account_uuid, query);
  }

  @Get('analytics')
  @UseGuards(JwtGuard)
  getAnalytics(@CurrentUser('account_uuid') account_uuid: string) {
    return this.campaignsService.getAnalytics(account_uuid);
  }

  @Get('segment')
  @UseGuards(JwtGuard)
  getCustomersBySegment(@CurrentUser('account_uuid') account_uuid: string, @Query(new ZodValidationPipe(CustomerSegmentQuerySchema)) query: CustomerSegmentQueryType) {
    try {
      return this.campaignsService.getCustomersBySegment(account_uuid, query);
    } catch (error) {
      throw error;
    }
  }

  @Get('generate-content')
  @UseGuards(JwtGuard)
  generateContent(@CurrentUser('account_uuid') account_uuid: string, @Query(new ZodValidationPipe(GenerateCampaignContentQuerySchema)) query: GenerateCampaignContentQueryType) {
    return this.campaignsService.generateContent(account_uuid, query);
  }

  @Get(':uuid')
  @UseGuards(JwtGuard)
  findOne(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.campaignsService.findOne(uuid, account_uuid);
  }

  @Patch(':uuid')
  @UseGuards(JwtGuard)
  update(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string, @Body() updateCampaignDto: UpdateCampaignDto) {
    return this.campaignsService.update(uuid, account_uuid, updateCampaignDto);
  }


  @Delete(':uuid')
  @UseGuards(JwtGuard)
  remove(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.campaignsService.remove(uuid, account_uuid);
  }

  @Post(':uuid/duplicate')
  @UseGuards(JwtGuard)
  duplicate(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.campaignsService.duplicate(uuid, account_uuid);
  }

  @Post(':uuid/run')
  @UseGuards(JwtGuard)
  runCampaign(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.campaignsService.runCampaign(uuid, account_uuid);
  }


}
