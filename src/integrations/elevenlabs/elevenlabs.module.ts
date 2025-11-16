import { Module } from '@nestjs/common';
import { VoicesService } from './services/voices.service';
import { ElevenLabsConfig } from './config/elevenlabs.config';
import { ConfigModule } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';

@Module({
    imports: [ConfigModule, HttpModule],
    providers: [VoicesService, ElevenLabsConfig, Logger],
    exports: [VoicesService],
})
export class ElevenlabsModule { }

