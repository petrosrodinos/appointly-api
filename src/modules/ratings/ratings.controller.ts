import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';
import { RatingQuerySchema, RatingQueryType } from './dto/rating-query.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../shared/pipes/zod.validation.pipe';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { RolesGuard } from '@/shared/guards/roles.guard';
import { AuthRoles } from '../auth/interfaces/auth.interface';
import { Roles } from '@/shared/decorators/roles.decorator';

@Controller('ratings')
export class RatingsController {
  constructor(private readonly ratingsService: RatingsService) { }

  @Post()
  create(@Body() createRatingDto: CreateRatingDto) {
    return this.ratingsService.create(createRatingDto);
  }

  @Get()
  findAll(@Query(new ZodValidationPipe(RatingQuerySchema)) query: RatingQueryType) {
    return this.ratingsService.findAll(query);
  }

  @Get('average/:provider_uuid')
  getProviderAverageRating(@Param('provider_uuid') provider_uuid: string) {
    return this.ratingsService.getProviderAverageRating(provider_uuid);
  }

  @Get(':uuid')
  @UseGuards(JwtGuard)
  findOne(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.ratingsService.findOne(uuid, account_uuid);
  }

  @Get('booking/:booking_uuid')
  findOneByBookingUuid(@Param('booking_uuid') booking_uuid: string) {
    return this.ratingsService.findOneByBookingUuid(booking_uuid);
  }

  @Get('ai-response/:uuid')
  @UseGuards(JwtGuard)
  generateAiRatingResponse(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.ratingsService.generateAiRatingResponse(uuid, account_uuid);
  }

  @Get('average/customers/:provider_uuid')
  getProviderAverageRatingsByCustomers(@Param('provider_uuid') provider_uuid: string) {
    return this.ratingsService.getProviderAverageRatingsByCustomers(provider_uuid);
  }

  @Patch(':uuid')
  @UseGuards(JwtGuard)
  update(@Param('uuid') uuid: string, @Body() updateRatingDto: UpdateRatingDto, @CurrentUser('account_uuid') account_uuid: string) {
    return this.ratingsService.update(uuid, updateRatingDto, account_uuid);
  }

  @Delete(':uuid')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(AuthRoles.ADMIN)
  remove(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.ratingsService.remove(uuid, account_uuid);
  }
}
