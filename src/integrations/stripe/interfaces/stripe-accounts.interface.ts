export interface StripeConnectAccount {
    account_id: string;
    charges_enabled: boolean;
    details_submitted: boolean;
    payouts_enabled: boolean;
    finished_onboarding: boolean;
    individual?: any;
    company?: any;
    external_accounts?: any;
    business_profile?: any;
    requirements?: any;
    capabilities: {
        transfers?: boolean;
        card_payments?: boolean;
        payouts?: boolean;
    };
}


export interface OnboardingLinkResponse {
    object: string;
    created: number;
    expires_at: number;
    url: string;
}

