import { Module } from '@nestjs/common';
import { VoicesService } from './services/voices.service';
import { ElevenLabsConfig } from './config/elevenlabs.config';
import { ConfigModule } from '@nestjs/config';
import { Logger } from '@nestjs/common';
@Module({
    imports: [ConfigModule],
    providers: [VoicesService, ElevenLabsConfig, Logger],
    exports: [VoicesService],
})
export class ElevenlabsModule { }

