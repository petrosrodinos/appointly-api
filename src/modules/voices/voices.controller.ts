import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { VoicesService } from './voices.service';
import { CreateVoiceDto, PlayVoiceDto } from './dto/create-voice.dto';
import { UpdateVoiceDto } from './dto/update-voice.dto';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { JwtGuard } from '@/shared/guards/jwt.guard';

@Controller('voices')
@UseGuards(JwtGuard)
export class VoicesController {
  constructor(private readonly voicesService: VoicesService) { }

  @Post()
  create(@CurrentUser('account_uuid') account_uuid: string, @Body() createVoiceDto: CreateVoiceDto) {
    return this.voicesService.create(account_uuid, createVoiceDto);
  }

  @Get(':uuid')
  findOne(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.voicesService.findOne(account_uuid, uuid);
  }

  @Get()
  findAll(@CurrentUser('account_uuid') account_uuid: string) {
    return this.voicesService.findAll(account_uuid);
  }

  @Patch(':uuid')
  update(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string, @Body() updateVoiceDto: UpdateVoiceDto) {
    return this.voicesService.update(account_uuid, uuid, updateVoiceDto);
  }

  @Delete(':uuid')
  remove(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.voicesService.remove(account_uuid, uuid);
  }

  @Post(':uuid/play')
  playVoice(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string, @Body() playVoiceDto: PlayVoiceDto) {
    return this.voicesService.playVoice(account_uuid, uuid, playVoiceDto);
  }
}
