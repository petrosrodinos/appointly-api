import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AuthenticatedSocket } from '../interfaces/websocket-client.interface';

export const WsCurrentUser = createParamDecorator(
    (data: keyof AuthenticatedSocket['user'] | undefined, ctx: ExecutionContext) => {
        const client: AuthenticatedSocket = ctx.switchToWs().getClient<AuthenticatedSocket>();
        const user = client.user;

        if (!user) {
            return null;
        }

        return data ? user[data] : user;
    },
);
