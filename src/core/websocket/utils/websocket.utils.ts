import { Socket } from 'socket.io';

export const isFromLandingUrl = (client: Socket): boolean => {
    const landingUrl = process.env.LANDING_URL;
    if (!landingUrl) return false;

    const origin = client.handshake.headers.origin;
    if (!origin) return false;

    const normalizedOrigin = origin.replace(/\/$/, '');
    const normalizedLandingUrl = landingUrl.replace(/\/$/, '');

    return normalizedOrigin === normalizedLandingUrl;
};
