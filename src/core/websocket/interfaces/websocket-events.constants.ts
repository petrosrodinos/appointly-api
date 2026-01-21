export const WEBSOCKET_EVENTS = {
    CONNECTION: {
        CONNECT: 'connection',
        DISCONNECT: 'disconnect',
        ERROR: 'error',
    },
    CHAT: {
        MESSAGE_RECEIVED: 'chat:message_received',
        MESSAGE_SENT: 'chat:message_sent',
        TYPING: 'chat:typing',
        STOP_TYPING: 'chat:stop_typing',
        READ: 'chat:read',
    },
} as const;

export type WebsocketEventCategory = keyof typeof WEBSOCKET_EVENTS;
export type WebsocketEventType<T extends WebsocketEventCategory> = typeof WEBSOCKET_EVENTS[T][keyof typeof WEBSOCKET_EVENTS[T]];
