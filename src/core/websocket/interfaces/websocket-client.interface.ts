import { Socket } from 'socket.io';

export interface AuthenticatedSocket extends Socket {
    user: {
        account_uuid: string;
        email?: string;
        role?: string;
    };
    is_landing_client?: boolean;
}

export interface WebsocketConnectionInfo {
    socket_id: string;
    account_uuid: string;
    connected_at: Date;
    rooms: string[];
}

export interface WebsocketEmitOptions {
    exclude_sender?: boolean;
    sender_socket_id?: string;
}
