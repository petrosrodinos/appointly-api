import { Module, Global } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { WebsocketGateway } from './websocket.gateway';
import { WebsocketService } from './websocket.service';
import { WsJwtGuard } from './guards/ws-jwt.guard';
import { ChatWebsocketGateway } from './domains/chat/chat-websocket.gateway';
import { ChatWebsocketService } from './domains/chat/chat-websocket.service';

@Global()
@Module({
    imports: [
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                secret: configService.get<string>('JWT_SECRET'),
                signOptions: {
                    expiresIn: configService.get<string>('JWT_EXPIRES_IN', '7d'),
                },
            }),
        }),
    ],
    providers: [
        WebsocketGateway,
        WebsocketService,
        WsJwtGuard,
        ChatWebsocketGateway,
        ChatWebsocketService,
    ],
    exports: [WebsocketService, ChatWebsocketService],
})
export class WebsocketModule { }
