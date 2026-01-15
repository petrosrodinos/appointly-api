import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { FeatureFlagsService } from './feature-flags.service';
import { CreateFeatureFlagDto } from './dto/create-feature-flag.dto';
import { UpdateFeatureFlagDto } from './dto/update-feature-flag.dto';
import { AuthRoles } from 'src/modules/auth/interfaces/auth.interface';
import { RolesGuard } from '@/shared/guards/roles.guard';
import { Roles } from '@/shared/decorators/roles.decorator';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { ZodValidationPipe } from '@/shared/pipes/zod.validation.pipe';
import { FeatureFlagQuerySchema, FeatureFlagQueryType } from './dto/feature-flag-query.schema';

@Controller('feature-flags')
export class FeatureFlagsController {
  constructor(private readonly featureFlagsService: FeatureFlagsService) { }

  @Post()
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(AuthRoles.ADMIN)
  create(@Body() createFeatureFlagDto: CreateFeatureFlagDto) {
    return this.featureFlagsService.create(createFeatureFlagDto);
  }

  @Get()
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(AuthRoles.ADMIN)
  findAll(@Query(new ZodValidationPipe(FeatureFlagQuerySchema)) query: FeatureFlagQueryType) {
    return this.featureFlagsService.findAll(query);
  }

  @Get('grouped')
  findGrouped() {
    return this.featureFlagsService.findGrouped();
  }

  @Get(':uuid')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(AuthRoles.ADMIN)
  findOne(@Param('uuid') uuid: string) {
    return this.featureFlagsService.findOne(uuid);
  }

  @Patch(':uuid')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(AuthRoles.ADMIN)
  update(@Param('uuid') uuid: string, @Body() updateFeatureFlagDto: UpdateFeatureFlagDto) {
    return this.featureFlagsService.update(uuid, updateFeatureFlagDto);
  }

  @Delete(':uuid')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(AuthRoles.ADMIN)
  remove(@Param('uuid') uuid: string) {
    return this.featureFlagsService.remove(uuid);
  }
}
