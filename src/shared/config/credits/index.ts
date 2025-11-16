import { MessageChannel } from "generated/prisma";

export const CreditsCosts = {
  [MessageChannel.EMAIL]: 0.01,
  [MessageChannel.SMS]: 0.05,
  [MessageChannel.WHATSAPP]: 0.03,
  [MessageChannel.PUSH_NOTIFICATION]: 0.001,
  [MessageChannel.IN_APP_NOTIFICATION]: 0.0001,
  [MessageChannel.CALL]: 0.2,
  CreditsPurchaseFee: 0.14,
} as const;

export const CreditsEstimationCosts = {
  ratings: 0.01,
  faq: 0.05,
  campaign: 0.02,
  chat: 0.03
} as const;
