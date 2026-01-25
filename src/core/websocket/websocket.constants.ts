export const WEBSOCKET_NAMESPACE = '/ws';
export const WEBSOCKET_CORS_ORIGIN = process.env.NODE_ENV === 'production'
    ? [process.env.APP_URL, process.env.LANDING_URL, process.env.LANDING_URL.replace('://', '://www.')].filter(Boolean)
    : '*';
export const WEBSOCKET_PING_INTERVAL = 25000;
export const WEBSOCKET_PING_TIMEOUT = 20000;
export const WEBSOCKET_MAX_HTTP_BUFFER_SIZE = 1e6;
