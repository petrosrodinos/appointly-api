import { Injectable, Logger } from '@nestjs/common';
import { Server } from 'socket.io';
import { v4 as uuidv4 } from 'uuid';
import { WEBSOCKET_ROOMS } from './interfaces/websocket-rooms.constants';
import type { WebsocketPayload } from './interfaces/websocket-payloads.interface';
import type { WebsocketConnectionInfo, WebsocketEmitOptions, AuthenticatedSocket } from './interfaces/websocket-client.interface';

@Injectable()
export class WebsocketService {
    private readonly logger = new Logger(WebsocketService.name);
    private server: Server;
    private readonly connections: Map<string, WebsocketConnectionInfo> = new Map();

    setServer(server: Server): void {
        this.server = server;
    }

    getServer(): Server {
        return this.server;
    }

    addConnection(socket: AuthenticatedSocket): void {
        const connectionInfo: WebsocketConnectionInfo = {
            socket_id: socket.id,
            user_uuid: socket.user.user_uuid,
            account_uuid: socket.user.account_uuid,
            connected_at: new Date(),
            rooms: [],
        };
        this.connections.set(socket.id, connectionInfo);
        this.logger.log(`Client connected: ${socket.id} (User: ${socket.user.user_uuid})`);
    }

    removeConnection(socketId: string): void {
        this.connections.delete(socketId);
        this.logger.log(`Client disconnected: ${socketId}`);
    }

    getConnectionBySocketId(socketId: string): WebsocketConnectionInfo | undefined {
        return this.connections.get(socketId);
    }

    getConnectionsByUserUuid(userUuid: string): WebsocketConnectionInfo[] {
        return Array.from(this.connections.values()).filter(
            (conn) => conn.user_uuid === userUuid,
        );
    }

    getConnectionsByAccountUuid(accountUuid: string): WebsocketConnectionInfo[] {
        return Array.from(this.connections.values()).filter(
            (conn) => conn.account_uuid === accountUuid,
        );
    }

    getActiveConnectionsCount(): number {
        return this.connections.size;
    }

    joinRoom(socketId: string, room: string): void {
        const socket = this.server?.sockets.sockets.get(socketId);
        if (socket) {
            socket.join(room);
            const connection = this.connections.get(socketId);
            if (connection && !connection.rooms.includes(room)) {
                connection.rooms.push(room);
            }
            this.logger.debug(`Socket ${socketId} joined room: ${room}`);
        }
    }

    leaveRoom(socketId: string, room: string): void {
        const socket = this.server?.sockets.sockets.get(socketId);
        if (socket) {
            socket.leave(room);
            const connection = this.connections.get(socketId);
            if (connection) {
                connection.rooms = connection.rooms.filter((r) => r !== room);
            }
            this.logger.debug(`Socket ${socketId} left room: ${room}`);
        }
    }

    joinUserRoom(socket: AuthenticatedSocket): void {
        const userRoom = WEBSOCKET_ROOMS.USER(socket.user.user_uuid);
        const accountRoom = WEBSOCKET_ROOMS.ACCOUNT(socket.user.account_uuid);
        this.joinRoom(socket.id, userRoom);
        this.joinRoom(socket.id, accountRoom);
    }

    private createPayload<T extends WebsocketPayload>(data: Omit<T, 'timestamp' | 'event_id'>): T {
        return {
            ...data,
            timestamp: new Date().toISOString(),
            event_id: uuidv4(),
        } as T;
    }

    emitToUser<T extends WebsocketPayload>(
        userUuid: string,
        event: string,
        data: Omit<T, 'timestamp' | 'event_id'>,
        options?: WebsocketEmitOptions,
    ): void {
        const room = WEBSOCKET_ROOMS.USER(userUuid);
        const payload = this.createPayload<T>(data);

        if (options?.exclude_sender && options.sender_socket_id) {
            this.server?.to(room).except(options.sender_socket_id).emit(event, payload);
        } else {
            this.server?.to(room).emit(event, payload);
        }

        this.logger.debug(`Emitted ${event} to user ${userUuid}`);
    }

    emitToAccount<T extends WebsocketPayload>(
        accountUuid: string,
        event: string,
        data: Omit<T, 'timestamp' | 'event_id'>,
        options?: WebsocketEmitOptions,
    ): void {
        const room = WEBSOCKET_ROOMS.ACCOUNT(accountUuid);
        const payload = this.createPayload<T>(data);

        if (options?.exclude_sender && options.sender_socket_id) {
            this.server?.to(room).except(options.sender_socket_id).emit(event, payload);
        } else {
            this.server?.to(room).emit(event, payload);
        }

        this.logger.debug(`Emitted ${event} to account ${accountUuid}`);
    }

    emitToRoom<T extends WebsocketPayload>(
        room: string,
        event: string,
        data: Omit<T, 'timestamp' | 'event_id'>,
        options?: WebsocketEmitOptions,
    ): void {
        const payload = this.createPayload<T>(data);

        if (options?.exclude_sender && options.sender_socket_id) {
            this.server?.to(room).except(options.sender_socket_id).emit(event, payload);
        } else {
            this.server?.to(room).emit(event, payload);
        }

        this.logger.debug(`Emitted ${event} to room ${room}`);
    }

    emitToSocket<T extends WebsocketPayload>(
        socketId: string,
        event: string,
        data: Omit<T, 'timestamp' | 'event_id'>,
    ): void {
        const payload = this.createPayload<T>(data);
        this.server?.to(socketId).emit(event, payload);
        this.logger.debug(`Emitted ${event} to socket ${socketId}`);
    }

    broadcast<T extends WebsocketPayload>(
        event: string,
        data: Omit<T, 'timestamp' | 'event_id'>,
        options?: WebsocketEmitOptions,
    ): void {
        const payload = this.createPayload<T>(data);

        if (options?.exclude_sender && options.sender_socket_id) {
            this.server?.except(options.sender_socket_id).emit(event, payload);
        } else {
            this.server?.emit(event, payload);
        }

        this.logger.debug(`Broadcasted ${event} to all clients`);
    }
}
