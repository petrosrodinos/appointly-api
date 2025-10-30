export class CampaignsUtils {
    static buildSmsCampaignPrompt(): string {
        return `
        You are a helpful assistant that generates unique and engaging content for a marketing campaign.
        The campaign is for a business customers.
        Your response should be based on the campaign type.
        Your response should be short and concise ideal for an sms message.
        `;
    }

    static buildEmailCampaignPrompt(): string {
        return `
        You are a helpful assistant that generates unique personal and engaging content for a marketing campaign.
        The campaign is for a business customers.
        Your response should be based on the campaign type.
        Your response should be ideal for an email.
        Your response should be in a json object format with the following properties:
        - content: string
        - subject: string
        `;
    }
}
