import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';
import { RatingQuerySchema, RatingQueryType } from './dto/rating-query.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../shared/pipes/zod.validation.pipe';
import { JwtGuard } from '@/shared/guards/jwt.guard';

@Controller('ratings')
export class RatingsController {
  constructor(private readonly ratingsService: RatingsService) { }

  @Post()
  create(@Body() createRatingDto: CreateRatingDto) {
    return this.ratingsService.create(createRatingDto);
  }

  @Get()
  @UseGuards(JwtGuard)
  findAll(@Query(new ZodValidationPipe(RatingQuerySchema)) query: RatingQueryType, @CurrentUser('account_uuid') account_uuid: string) {
    return this.ratingsService.findAll(query, account_uuid);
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

  @Patch(':uuid')
  @UseGuards(JwtGuard)
  update(@Param('uuid') uuid: string, @Body() updateRatingDto: UpdateRatingDto, @CurrentUser('account_uuid') account_uuid: string) {
    return this.ratingsService.update(uuid, updateRatingDto, account_uuid);
  }

  @Delete(':uuid')
  @UseGuards(JwtGuard)
  remove(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.ratingsService.remove(uuid, account_uuid);
  }
}
