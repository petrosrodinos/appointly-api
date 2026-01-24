import { CanActivate, ExecutionContext, Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';
import type { AuthenticatedSocket } from '../interfaces/websocket-client.interface';
import { isFromLandingUrl } from '../utils/websocket.utils';

@Injectable()
export class WsJwtGuard implements CanActivate {
    private readonly logger = new Logger(WsJwtGuard.name);

    constructor(private readonly jwtService: JwtService) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        try {
            const client: Socket = context.switchToWs().getClient<Socket>();

            if ((client as AuthenticatedSocket).is_landing_client) {
                return true;
            }

            if (isFromLandingUrl(client)) {
                return true;
            }

            const token = this.extractTokenFromHandshake(client);

            if (!token) {
                throw new WsException('Authentication token not provided');
            }

            const payload = await this.jwtService.verifyAsync(token, {
                secret: process.env.JWT_SECRET,
            });

            (client as AuthenticatedSocket).user = {
                account_uuid: payload.account_uuid,
                email: payload.email,
                role: payload.role,
            };

            return true;
        } catch (error) {
            this.logger.error(`WebSocket authentication failed: ${error.message}`);
            throw new WsException('Invalid or expired authentication token');
        }
    }

    private extractTokenFromHandshake(client: Socket): string | undefined {
        const authHeader = client.handshake.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            return authHeader.substring(7);
        }

        const authQuery = client.handshake.auth?.token;
        if (authQuery) {
            return authQuery;
        }

        const tokenQuery = client.handshake.query?.token;
        if (typeof tokenQuery === 'string') {
            return tokenQuery;
        }

        return undefined;
    }
}
