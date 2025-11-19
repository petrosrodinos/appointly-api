import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CloneVoiceDto, CreateVoiceDto, PlayVoiceDto } from './dto/create-voice.dto';
import { UpdateVoiceDto } from './dto/update-voice.dto';
import { VoicesService as ElevenLabsVoicesService } from '@/integrations/elevenlabs/services/voices.service';
import { PrismaService } from '@/core/databases/prisma/prisma.service';
import { UsersVoicesSearchType, VoiceSearchType } from './dto/voice-search.schema';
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

      const [voices, voiceExists] = await Promise.all([
        this.prisma.voices.findMany({
          where: {
            account_uuid,
          },
        }),
        this.prisma.voices.findFirst({
          where: { account_uuid, voice_id: createVoiceDto.voice_id },
        }),
      ]);

      if (voiceExists) {
        throw new BadRequestException('Voice already exists');
      }

      const isFirstVoice = voices.length === 0;

      const voice = await this.prisma.voices.create({
        data: {
          name: createVoiceDto.name,
          voice_id: createVoiceDto.voice_id,
          account_uuid: account_uuid,
          is_default: isFirstVoice,
          metadata: createVoiceDto.metadata,
        },
      });

      return voice;

    } catch (error) {
      throw error;
    }
  }

  async findAll(account_uuid: string, query: UsersVoicesSearchType) {
    try {

      let where: any = {
        account_uuid,
      }

      if (query.is_default) {
        where.is_default = true;
      }

      const voices = await this.prisma.voices.findMany({
        where,
      });

      const elevenlabsVoices = await Promise.all(voices.map(voice => this.elevenlabsService.getCustomVoice(voice.voice_id)));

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

      let elevenlabsVoice;

      if (voice.custom) {
        elevenlabsVoice = await this.elevenlabsService.getCustomVoice(voice.voice_id);
      } else {
        elevenlabsVoice = await this.elevenlabsService.getSharedVoice(voice.voice_id, voice.metadata as VoiceSearchType);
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

      await this.prisma.$transaction([
        this.prisma.voices.updateMany({
          where: { account_uuid },
          data: { is_default: false }
        }),
        this.prisma.voices.update({
          where: { uuid },
          data: {
            name: updateVoiceDto.name,
            is_default: updateVoiceDto.is_default,
          }
        })
      ]);

      return { message: 'Voice updated successfully' };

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

      if (existingVoice.custom) {
        await this.elevenlabsService.removeVoice(existingVoice.voice_id);
      }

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

      const [customVoice, existingVoices] = await Promise.all([
        this.prisma.voices.findFirst({
          where: {
            account_uuid,
            custom: true,
          },
        }),
        this.prisma.voices.findMany({
          where: {
            account_uuid,
          },
        }),
      ]);

      if (customVoice) {
        throw new BadRequestException('You can only have one cloned voice');
      }

      if (!files || files.length === 0) {
        throw new BadRequestException('At least one audio file is required');
      }

      for (const file of files) {
        if (!file.buffer || file.buffer.length === 0) {
          throw new BadRequestException('One or more audio files are empty or invalid');
        }
      }

      const elevenLabsResponse = await this.elevenlabsService.cloneVoice(
        cloneVoiceDto.name,
        files,
      );

      const voiceId = elevenLabsResponse.voiceId;

      if (!voiceId) {
        throw new BadRequestException('Failed to create voice: voice ID not returned from ElevenLabs');
      }


      const isFirstVoice = existingVoices.length === 0;

      const voice = await this.prisma.voices.create({
        data: {
          name: cloneVoiceDto.name,
          voice_id: voiceId,
          account_uuid: account_uuid,
          custom: true,
          is_default: isFirstVoice,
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

  async playSample(account_uuid: string, uuid: string) {

    try {

      const voice = await this.findOne(account_uuid, uuid);

      if (!voice) {
        throw new NotFoundException('Voice not found');
      }

      const firstSample = voice.elevenlabs_voice.samples[0];

      const audio = await this.elevenlabsService.getAudioFromSample(voice.voice_id, firstSample.sample_id);

      return audio;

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
