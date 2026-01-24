import {
    WebSocketGateway,
    WebSocketServer,
    OnGatewayInit,
    OnGatewayConnection,
    OnGatewayDisconnect,
    SubscribeMessage,
    MessageBody,
    ConnectedSocket,
} from '@nestjs/websockets';
import { Logger, UseGuards } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { WebsocketService } from './websocket.service';
import { WsJwtGuard } from './guards/ws-jwt.guard';
import { WEBSOCKET_EVENTS } from './interfaces/websocket-events.constants';
import type { AuthenticatedSocket } from './interfaces/websocket-client.interface';
import {
    WEBSOCKET_CORS_ORIGIN,
    WEBSOCKET_PING_INTERVAL,
    WEBSOCKET_PING_TIMEOUT,
    WEBSOCKET_MAX_HTTP_BUFFER_SIZE,
} from './websocket.constants';
import { isFromLandingUrl } from './utils/websocket.utils';

@WebSocketGateway({
    cors: {
        origin: WEBSOCKET_CORS_ORIGIN,
        credentials: true,
    },
    pingInterval: WEBSOCKET_PING_INTERVAL,
    pingTimeout: WEBSOCKET_PING_TIMEOUT,
    maxHttpBufferSize: WEBSOCKET_MAX_HTTP_BUFFER_SIZE,
    transports: ['websocket', 'polling'],
})
export class WebsocketGateway
    implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    private readonly logger = new Logger(WebsocketGateway.name);

    @WebSocketServer()
    server: Server;

    constructor(
        private readonly websocketService: WebsocketService,
        private readonly jwtService: JwtService,
    ) { }

    afterInit(server: Server): void {
        this.websocketService.setServer(server);
        this.logger.log('WebSocket Gateway initialized');
    }

    async handleConnection(client: Socket): Promise<void> {
        try {
            const isFromLanding = isFromLandingUrl(client);

            if (isFromLanding) {
                const clientUuid = client.handshake.auth?.client_uuid;
                (client as AuthenticatedSocket).user = {
                    account_uuid: clientUuid,
                };
                (client as AuthenticatedSocket).is_landing_client = true;

                this.websocketService.addConnection(client as AuthenticatedSocket);

                client.emit('connected', {
                    socket_id: client.id,
                    account_uuid: clientUuid,
                });

                this.logger.log(
                    `Landing client connected: ${client.id} (Account UUID: ${clientUuid})`,
                );
                return;
            }

            const token = this.extractToken(client);

            if (!token) {
                this.logger.warn(`Client ${client.id} connection rejected: No token provided`);
                client.emit(WEBSOCKET_EVENTS.CONNECTION.ERROR, { message: 'Authentication required' });
                client.disconnect();
                return;
            }

            const payload = await this.jwtService.verifyAsync(token, {
                secret: process.env.JWT_SECRET,
            });

            (client as AuthenticatedSocket).user = {
                account_uuid: payload.account_uuid,
                email: payload.email,
                role: payload.role,
            };

            this.websocketService.addConnection(client as AuthenticatedSocket);
            this.websocketService.joinAccountRoom(client as AuthenticatedSocket);

            client.emit('connected', {
                socket_id: client.id,
                account_uuid: payload.account_uuid,
            });

            this.logger.log(
                `Client connected: ${client.id} (Account: ${payload.account_uuid})`,
            );
        } catch (error) {
            this.logger.warn(`Client ${client.id} connection failed: ${error.message}`);
            client.emit(WEBSOCKET_EVENTS.CONNECTION.ERROR, { message: 'Invalid authentication token' });
            client.disconnect();
        }
    }

    handleDisconnect(client: Socket): void {
        this.websocketService.removeConnection(client.id);
        this.logger.log(`Client disconnected: ${client.id}`);
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('join_room')
    handleJoinRoom(
        @ConnectedSocket() client: AuthenticatedSocket,
        @MessageBody() data: { room: string },
    ): void {
        this.websocketService.joinRoom(client.id, data.room);
        client.emit('room_joined', { room: data.room });
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('leave_room')
    handleLeaveRoom(
        @ConnectedSocket() client: AuthenticatedSocket,
        @MessageBody() data: { room: string },
    ): void {
        this.websocketService.leaveRoom(client.id, data.room);
        client.emit('room_left', { room: data.room });
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('ping')
    handlePing(@ConnectedSocket() client: AuthenticatedSocket): void {
        client.emit('pong', { timestamp: new Date().toISOString() });
    }

    private extractToken(client: Socket): string | undefined {
        const authHeader = client.handshake.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            return authHeader.substring(7);
        }

        const authToken = client.handshake.auth?.token;
        if (authToken) {
            return authToken;
        }

        const queryToken = client.handshake.query?.token;
        if (typeof queryToken === 'string') {
            return queryToken;
        }

        return undefined;
    }
}
