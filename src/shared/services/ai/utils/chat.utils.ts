import { Account, ChatMessage } from "generated/prisma";
import { DateTime } from "luxon";

export class ChatUtils {

    static buildChatPrompt(provider: Account, text: string, messages: ChatMessage[]): string {
        const service_url_template = `${process.env.APP_URL}/book/:service_uuid`;

        const provider_timezone = provider?.timezone ?? 'UTC';
        const provider_current_date = DateTime.now().setZone(provider_timezone).toFormat('yyyy-MM-dd HH:mm');

        const finalMessages = messages.slice(0, 10).map(message => {
            return {
                role: message.sender_uuid === provider.uuid ? 'provider' : 'client',
                content: message.content,
            }
        });

        return `You are a helpful assistant that generates responses for a chat and you are speaking with a client. 
        You are given the following information about the provider: ${JSON.stringify(provider)}.
        and more information about the providers policies, procedures, etc: ${text}.
        The chat has the following messages: ${JSON.stringify(finalMessages)}.
        When asked a service details, provide the summary of the service description.
        When asked a question about booking an appointment or availability for a specific service, tell the client to visit ${service_url_template},
        if there are multiple services, inform the client they can select the service they want to book from the list of services.
        The current date in ${provider_timezone} is ${provider_current_date}.
        When asked a question that is not related to the provider or the chat, tell the client that you are not able to answer that question.
        Check for closure periods and inform the client if the provider is closed for the day.
        `
    }

}