import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CloneVoiceDto, CreateVoiceDto, PlayVoiceDto } from './dto/create-voice.dto';
import { UpdateVoiceDto } from './dto/update-voice.dto';
import { VoicesService as ElevenLabsVoicesService } from '@/integrations/elevenlabs/services/voices.service';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { VoiceSearchType } from './dto/voice-search.schema';
import { CacheService } from '@/shared/services/cache/cache.service';

@Injectable()
export class VoicesService {

  constructor(
    private readonly elevenlabsService: ElevenLabsVoicesService,
    private readonly prisma: PrismaService,
    private cacheService: CacheService
  ) { }

  async create(account_uuid: string, createVoiceDto: CreateVoiceDto) {
    try {

      const voice = await this.prisma.voices.create({
        data: {
          name: createVoiceDto.name,
          voice_id: createVoiceDto.voice_id,
          account_uuid: account_uuid,
        },
      });

      return voice;

    } catch (error) {
      throw error;
    }
  }

  async findAll(account_uuid: string) {
    try {
      const voices = await this.prisma.voices.findMany({
        where: { account_uuid },
      });

      const elevenlabsVoices = await Promise.all(voices.map(voice => this.elevenlabsService.getVoice(voice.voice_id)));

      return voices.map((voice, index) => ({
        ...voice,
        elevenlabs_voice: elevenlabsVoices[index],
      }));

    } catch (error) {
      throw error;
    }
  }

  async findOne(account_uuid: string, uuid: string) {
    try {

      const voice = await this.prisma.voices.findUnique({
        where: { uuid, account_uuid },
      });

      if (!voice) {
        throw new NotFoundException('Voice not found');
      }

      const elevenlabsVoice = await this.elevenlabsService.getVoice(voice.voice_id);

      if (!elevenlabsVoice) {
        throw new NotFoundException('Voice not found');
      }

      return {
        ...voice,
        elevenlabs_voice: elevenlabsVoice,
      };

    } catch (error) {
      throw error;
    }

  }

  async update(account_uuid: string, uuid: string, updateVoiceDto: UpdateVoiceDto) {
    try {

      const existingVoice = await this.prisma.voices.findUnique({
        where: { uuid, account_uuid },
      });

      if (!existingVoice) {
        throw new NotFoundException('Voice not found');
      }

      const voice = await this.prisma.voices.update({
        where: { uuid, account_uuid },
        data: updateVoiceDto,
      });

      return voice;

    } catch (error) {
      throw error;
    }
  }

  async remove(account_uuid: string, uuid: string) {
    try {

      const existingVoice = await this.prisma.voices.findUnique({
        where: { uuid, account_uuid },
      });

      if (!existingVoice) {
        throw new NotFoundException('Voice not found');
      }

      await this.elevenlabsService.removeVoice(existingVoice.voice_id);

      await this.prisma.voices.delete({
        where: { uuid, account_uuid },
      });

      return { message: 'Voice deleted successfully' };

    } catch (error) {
      throw error;
    }
  }

  async textToSpeech(account_uuid: string, uuid: string, playVoiceDto: PlayVoiceDto) {

    try {

      const voice = await this.prisma.voices.findUnique({
        where: { uuid, account_uuid },
      });

      if (!voice) {
        throw new NotFoundException('Voice not found');
      }

      return await this.elevenlabsService.textToSpeech(playVoiceDto.text, voice.voice_id);

    } catch (error) {
      throw error;
    }
  }

  async serveAudio(token: string) {

    try {
      const audio = await this.cacheService.get<Buffer>(token);
      if (!audio) {
        throw new NotFoundException('Audio not found');
      }
      return audio;
    } catch (error) {
      throw error;
    }
  }

  async searchVoices(filters: VoiceSearchType) {
    try {
      return await this.elevenlabsService.searchVoices(filters);
    } catch (error) {
      throw error;
    }
  }

  async cloneVoice(account_uuid: string, files: Express.Multer.File[], cloneVoiceDto: CloneVoiceDto) {
    try {
      if (!files || files.length === 0) {
        throw new BadRequestException('At least one audio file is required');
      }

      const validFiles = files.filter(file => {
        const validMimeTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/mpeg3', 'audio/x-mpeg-3'];
        return file && file.buffer && validMimeTypes.includes(file.mimetype);
      });

      if (validFiles.length === 0) {
        throw new BadRequestException('No valid audio files provided. Supported formats: MP3, WAV');
      }

      const elevenLabsResponse = await this.elevenlabsService.cloneVoice(
        cloneVoiceDto.name,
        validFiles,
      );

      const voiceId = elevenLabsResponse.voiceId || (elevenLabsResponse as any).voice_id;

      if (!voiceId) {
        throw new BadRequestException('Failed to create voice: voice ID not returned from ElevenLabs');
      }

      const voice = await this.prisma.voices.create({
        data: {
          name: cloneVoiceDto.name,
          voice_id: voiceId,
          account_uuid: account_uuid,
          custom: true,
        },
      });

      return {
        ...voice,
        elevenlabs_voice: elevenLabsResponse,
      };
    } catch (error) {
      throw error;
    }
  }

  private async removeAllVoices(account_uuid: string) {
    try {

      const existingVoices = await this.prisma.voices.findMany({
        where: { account_uuid },
      });

      if (existingVoices.length === 0) {
        return;
      }

      await Promise.all(existingVoices.map(voice => this.elevenlabsService.removeVoice(voice.voice_id)));

      await this.prisma.voices.deleteMany({
        where: { account_uuid },
      });

      return { message: 'Voices deleted successfully' };

    } catch (error) {
      throw error;
    }
  }
}
