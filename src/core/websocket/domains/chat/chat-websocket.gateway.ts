import {
    WebSocketGateway,
    SubscribeMessage,
    MessageBody,
    ConnectedSocket,
} from '@nestjs/websockets';
import { Logger, UseGuards } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { WsJwtGuard } from '../../guards/ws-jwt.guard';
import { WsCurrentUser } from '../../decorators/ws-current-user.decorator';
import { WEBSOCKET_EVENTS } from '../../interfaces/websocket-events.constants';
import type { AuthenticatedSocket } from '../../interfaces/websocket-client.interface';
import { ChatWebsocketService } from './chat-websocket.service';

@WebSocketGateway()
export class ChatWebsocketGateway {
    private readonly logger = new Logger(ChatWebsocketGateway.name);

    constructor(private readonly chatWebsocketService: ChatWebsocketService) { }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage(WEBSOCKET_EVENTS.CHAT.JOIN)
    handleJoinChat(
        @ConnectedSocket() client: AuthenticatedSocket,
        @MessageBody() data: { chat_uuid: string },
    ): void {
        this.chatWebsocketService.joinChat(client.id, data.chat_uuid);
        client.emit(WEBSOCKET_EVENTS.CHAT.JOINED, { chat_uuid: data.chat_uuid });
        this.logger.debug(`Client ${client.id} joined chat ${data.chat_uuid}`);
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage(WEBSOCKET_EVENTS.CHAT.LEAVE)
    handleLeaveChat(
        @ConnectedSocket() client: AuthenticatedSocket,
        @MessageBody() data: { chat_uuid: string },
    ): void {
        this.chatWebsocketService.leaveChat(client.id, data.chat_uuid);
        client.emit(WEBSOCKET_EVENTS.CHAT.LEFT, { chat_uuid: data.chat_uuid });
        this.logger.debug(`Client ${client.id} left chat ${data.chat_uuid}`);
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage(WEBSOCKET_EVENTS.CHAT.TYPING)
    handleTyping(
        @ConnectedSocket() client: AuthenticatedSocket,
        @MessageBody() data: { chat_uuid: string },
        @WsCurrentUser('account_uuid') accountUuid: string,
    ): void {
        this.chatWebsocketService.emitTyping(data.chat_uuid, accountUuid, client.id);
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage(WEBSOCKET_EVENTS.CHAT.STOP_TYPING)
    handleStopTyping(
        @ConnectedSocket() client: AuthenticatedSocket,
        @MessageBody() data: { chat_uuid: string },
        @WsCurrentUser('account_uuid') accountUuid: string,
    ): void {
        this.chatWebsocketService.emitStopTyping(data.chat_uuid, accountUuid, client.id);
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('test_message')
    handleTestMessage(
        @ConnectedSocket() client: AuthenticatedSocket,
        @MessageBody() data: { content: string },
        @WsCurrentUser('account_uuid') accountUuid: string,
    ): void {
        client.emit(WEBSOCKET_EVENTS.CHAT.MESSAGE_RECEIVED, {
            event_id: uuidv4(),
            chat_uuid: 'test',
            message_uuid: uuidv4(),
            sender_uuid: accountUuid,
            content: data.content,
            message_type: 'test',
            timestamp: new Date().toISOString(),
        });
    }
}
