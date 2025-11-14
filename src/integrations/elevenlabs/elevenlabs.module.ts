import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { VoicesService } from './services/voices.service';

@Module({
    imports: [HttpModule],
    providers: [VoicesService],
    exports: [VoicesService],
})
export class ElevenlabsModule { }

