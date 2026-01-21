import { Socket } from 'socket.io';

export interface AuthenticatedSocket extends Socket {
    user: {
        user_uuid: string;
        account_uuid: string;
        email: string;
        role: string;
    };
}

export interface WebsocketConnectionInfo {
    socket_id: string;
    user_uuid: string;
    account_uuid: string;
    connected_at: Date;
    rooms: string[];
}

export interface WebsocketEmitOptions {
    exclude_sender?: boolean;
    sender_socket_id?: string;
}
