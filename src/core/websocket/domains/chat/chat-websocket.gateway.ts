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
    @SubscribeMessage('join_chat')
    handleJoinChat(
        @ConnectedSocket() client: AuthenticatedSocket,
        @MessageBody() data: { chat_uuid: string },
    ): void {
        this.chatWebsocketService.joinChat(client.id, data.chat_uuid);
        client.emit('chat_joined', { chat_uuid: data.chat_uuid });
        this.logger.debug(`Client ${client.id} joined chat ${data.chat_uuid}`);
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('leave_chat')
    handleLeaveChat(
        @ConnectedSocket() client: AuthenticatedSocket,
        @MessageBody() data: { chat_uuid: string },
    ): void {
        this.chatWebsocketService.leaveChat(client.id, data.chat_uuid);
        client.emit('chat_left', { chat_uuid: data.chat_uuid });
        this.logger.debug(`Client ${client.id} left chat ${data.chat_uuid}`);
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('typing')
    handleTyping(
        @ConnectedSocket() client: AuthenticatedSocket,
        @MessageBody() data: { chat_uuid: string },
        @WsCurrentUser('user_uuid') userUuid: string,
    ): void {
        this.chatWebsocketService.emitTyping(data.chat_uuid, userUuid, client.id);
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('stop_typing')
    handleStopTyping(
        @ConnectedSocket() client: AuthenticatedSocket,
        @MessageBody() data: { chat_uuid: string },
        @WsCurrentUser('user_uuid') userUuid: string,
    ): void {
        this.chatWebsocketService.emitStopTyping(data.chat_uuid, userUuid, client.id);
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('test_message')
    handleTestMessage(
        @ConnectedSocket() client: AuthenticatedSocket,
        @MessageBody() data: { content: string },
        @WsCurrentUser('user_uuid') userUuid: string,
    ): void {
        client.emit(WEBSOCKET_EVENTS.CHAT.MESSAGE_RECEIVED, {
            event_id: uuidv4(),
            chat_uuid: 'test',
            message_uuid: uuidv4(),
            sender_uuid: userUuid,
            content: data.content,
            message_type: 'test',
            timestamp: new Date().toISOString(),
        });
    }
}
