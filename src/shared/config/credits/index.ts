export const CreditsConfig = {
  sms: (count: number) => {
    return count * 0.05;
  },
  email: (count: number) => {
    return count * 0.01;
  },
  whatsapp: (count: number) => {
    return count * 0.03;
  },
  push_notification: (count: number) => {
    return count * 0.001;
  },
  in_app_notification: (count: number) => {
    return count * 0.0001;
  },
} as const;

export const CreditsEstimationCosts = {
  ratings: 0.01,
  faq: 0.05,
  campaign: 0.02,
  chat: 0.03
} as const;
