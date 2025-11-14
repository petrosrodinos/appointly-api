import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateVoiceDto, PlayVoiceDto } from './dto/create-voice.dto';
import { UpdateVoiceDto } from './dto/update-voice.dto';
import { VoicesService as ElevenLabsVoicesService } from '@/integrations/elevenlabs/services/voices.service';
import { PrismaService } from '@/core/databases/prisma/prisma.service';

@Injectable()
export class VoicesService {

  constructor(private readonly elevenlabsService: ElevenLabsVoicesService, private readonly prisma: PrismaService) { }

  async create(account_uuid: string, createVoiceDto: CreateVoiceDto) {
    try {

      const voice = await this.prisma.voices.create({
        data: {
          title: createVoiceDto.title,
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
      //
      return voices;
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

      return voice;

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

      await this.prisma.voices.delete({
        where: { uuid, account_uuid },
      });

      return { message: 'Voice deleted successfully' };

    } catch (error) {
      throw error;
    }
  }

  async playVoice(account_uuid: string, uuid: string, playVoiceDto: PlayVoiceDto) {

    try {

      const voice = await this.prisma.voices.findUnique({
        where: { uuid, account_uuid },
      });

      if (!voice) {
        throw new NotFoundException('Voice not found');
      }

      return await this.elevenlabsService.playVoice(playVoiceDto.text, voice.voice_id);

    } catch (error) {
      throw error;
    }
  }
}
