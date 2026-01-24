import { Injectable, Logger } from '@nestjs/common';
import { WebsocketService } from '../../websocket.service';
import { WEBSOCKET_EVENTS } from '../../interfaces/websocket-events.constants';
import { WEBSOCKET_ROOMS } from '../../interfaces/websocket-rooms.constants';

@Injectable()
export class ChatWebsocketService {
    private readonly logger = new Logger(ChatWebsocketService.name);

    constructor(private readonly websocketService: WebsocketService) { }

    emitMessage(chatUuid: string, messageData: any): void {
        const room = WEBSOCKET_ROOMS.CHAT(chatUuid);
        this.websocketService.emitToRoom(room, WEBSOCKET_EVENTS.CHAT.MESSAGE_RECEIVED, messageData);
        this.logger.debug(`Emitted message to chat ${chatUuid}`);
    }

    emitTyping(chatUuid: string, accountUuid: string, excludeSocketId?: string): void {
        const room = WEBSOCKET_ROOMS.CHAT(chatUuid);
        this.websocketService.emitToRoom(
            room,
            WEBSOCKET_EVENTS.CHAT.TYPING_RECEIVED,
            {
                chat_uuid: chatUuid,
                account_uuid: accountUuid,
                is_typing: true,
                timestamp: new Date().toISOString(),
            },
            excludeSocketId ? { exclude_sender: true, sender_socket_id: excludeSocketId } : undefined
        );
    }

    emitStopTyping(chatUuid: string, accountUuid: string, excludeSocketId?: string): void {
        const room = WEBSOCKET_ROOMS.CHAT(chatUuid);
        this.websocketService.emitToRoom(
            room,
            WEBSOCKET_EVENTS.CHAT.STOP_TYPING_RECEIVED,
            {
                chat_uuid: chatUuid,
                account_uuid: accountUuid,
                is_typing: false,
                timestamp: new Date().toISOString(),
            },
            excludeSocketId ? { exclude_sender: true, sender_socket_id: excludeSocketId } : undefined
        );
    }

    emitMessageRead(chatUuid: string, accountUuid: string, messageUuid: string): void {
        const room = WEBSOCKET_ROOMS.CHAT(chatUuid);
        this.websocketService.emitToRoom(room, WEBSOCKET_EVENTS.CHAT.READ, {
            chat_uuid: chatUuid,
            account_uuid: accountUuid,
            message_uuid: messageUuid,
        });
    }

    joinChat(socketId: string, chatUuid: string): void {
        const room = WEBSOCKET_ROOMS.CHAT(chatUuid);
        this.websocketService.joinRoom(socketId, room);
        this.logger.debug(`Socket ${socketId} joined chat ${chatUuid}`);
    }

    leaveChat(socketId: string, chatUuid: string): void {
        const room = WEBSOCKET_ROOMS.CHAT(chatUuid);
        this.websocketService.leaveRoom(socketId, room);
        this.logger.debug(`Socket ${socketId} left chat ${chatUuid}`);
    }
}
