export const AppUrls = {
    billing: `${process.env.APP_URL}/dashboard/billing/account`,
    booking_success_url: (booking_uuid: string) => `${process.env.APP_URL}/booking/${booking_uuid}?session_id={CHECKOUT_SESSION_ID}`,
    booking_cancel_url: (booking_uuid: string) => `${process.env.APP_URL}/booking/${booking_uuid}`,
    provider_page: (provider_slug: string) => `${process.env.LANDING_URL}/${provider_slug}`,
    booking_url: (booking_uuid: string) => `${process.env.APP_URL}/booking/${booking_uuid}`,
    chat_url: (provider_uuid: string, recipient_uuid: string) => `${process.env.APP_URL}/chat/${provider_uuid}/${recipient_uuid}`,
    service_url: (service_uuid: string) => `${process.env.APP_URL}/book?service_uuid=${service_uuid}`,
    service_url_template: `${process.env.APP_URL}/book?service_uuid=:service_uuid`,
    review_url: (provider_uuid: string, recipient_uuid: string) => `${process.env.APP_URL}/bookings?client=${recipient_uuid}&provider=${provider_uuid}`,
} as const;

export const ApiUrls = {
    api_url: process.env.API_URL,
    voices_audio_url: (token: string) => `${process.env.API_URL}/voices/audio/${token}.mp3`,
    campaign_email_open: (campaign_uuid: string) => `${process.env.API_URL}/analytics-events/campaign/email/open/${campaign_uuid}`,
    booking_email_open: (booking_uuid: string) => `${process.env.API_URL}/analytics-events/booking/email/open/${booking_uuid}`,
    campaign_call_webhook: (campaign_uuid: string) => `${process.env.API_URL}/calls/webhook/${campaign_uuid}`,
} as const;