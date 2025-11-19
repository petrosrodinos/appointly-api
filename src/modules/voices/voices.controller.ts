import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, StreamableFile, Res, UseInterceptors, UploadedFiles, BadRequestException } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { VoicesService } from './voices.service';
import { CreateVoiceDto, PlayVoiceDto, CloneVoiceDto } from './dto/create-voice.dto';
import { UpdateVoiceDto } from './dto/update-voice.dto';
import { CurrentUser } from '@/shared/decorators/current-user.decorator';
import { JwtGuard } from '@/shared/guards/jwt.guard';
import { ZodValidationPipe } from '@/shared/pipes/zod.validation.pipe';
import { UsersVoicesSearchSchema, UsersVoicesSearchType, VoiceSearchSchema, VoiceSearchType } from './dto/voice-search.schema';

@Controller('voices')
export class VoicesController {
  constructor(private readonly voicesService: VoicesService) { }

  @Post()
  @UseGuards(JwtGuard)
  create(@CurrentUser('account_uuid') account_uuid: string, @Body() createVoiceDto: CreateVoiceDto) {
    return this.voicesService.create(account_uuid, createVoiceDto);
  }

  @Get('search')
  @UseGuards(JwtGuard)
  searchVoices(@Query(new ZodValidationPipe(VoiceSearchSchema)) query: VoiceSearchType) {
    try {
      return this.voicesService.searchVoices(query);
    } catch (error) {
      throw error;
    }
  }

  @Get()
  @UseGuards(JwtGuard)
  findAll(@CurrentUser('account_uuid') account_uuid: string, @Query(new ZodValidationPipe(UsersVoicesSearchSchema)) query: UsersVoicesSearchType) {
    return this.voicesService.findAll(account_uuid, query);
  }

  @Get('audio/:token.mp3')
  async serveAudio(@Param('token') token: string, @Res() res) {
    const audioBuffer = await this.voicesService.serveAudio(token);
    res.set({
      'Content-Type': 'audio/mpeg',
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=3600',
      'Content-Length': audioBuffer.length.toString(),
    });
    res.send(audioBuffer);
  }

  @Get(':uuid/sample')
  @UseGuards(JwtGuard)
  async playSample(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string, @Res() res) {
    const audioBuffer = await this.voicesService.playSample(account_uuid, uuid);
    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': audioBuffer.length,
    });
    res.send(audioBuffer);
  }

  @Get(':uuid')
  @UseGuards(JwtGuard)
  findOne(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.voicesService.findOne(account_uuid, uuid);
  }

  @Patch(':uuid')
  @UseGuards(JwtGuard)
  update(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string, @Body() updateVoiceDto: UpdateVoiceDto) {
    return this.voicesService.update(account_uuid, uuid, updateVoiceDto);
  }

  @Delete(':uuid')
  @UseGuards(JwtGuard)
  remove(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string) {
    return this.voicesService.remove(account_uuid, uuid);
  }

  @Post(':uuid/text-to-speech')
  @UseGuards(JwtGuard)
  async textToSpeech(@Param('uuid') uuid: string, @CurrentUser('account_uuid') account_uuid: string, @Body() playVoiceDto: PlayVoiceDto, @Res() res) {
    const audioBuffer = await this.voicesService.textToSpeech(account_uuid, uuid, playVoiceDto);
    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': audioBuffer.length,
    });
    res.send(audioBuffer);
  }

  @Post('clone')
  @UseGuards(JwtGuard)
  @UseInterceptors(FilesInterceptor('file', 10, {
    storage: memoryStorage(),
    fileFilter: (req, file, cb) => {
      const validMimeTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/mpeg3', 'audio/x-mpeg-3', 'audio/wave'];
      if (validMimeTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Invalid file type. Only MP3 and WAV files are allowed'), false);
      }
    },
    limits: {
      fileSize: 25 * 1024 * 1024,
    },
  }))
  async cloneVoice(
    @CurrentUser('account_uuid') account_uuid: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Body() cloneVoiceDto: CloneVoiceDto,
  ) {
    try {
      if (!files || files.length === 0) {
        throw new BadRequestException('At least one audio file is required');
      }
      return await this.voicesService.cloneVoice(account_uuid, files, cloneVoiceDto);
    } catch (error) {
      throw error;
    }
  }



}
