import { AppUrls } from "@/shared/config/app-urls";
import { Account, ChatMessage } from "generated/prisma";
import { DateTime } from "luxon";

export class ChatUtils {

    static buildChatPrompt(provider: Account, text: string, messages: ChatMessage[]): string {
        const service_url_template = AppUrls.service_url_template;

        const provider_timezone = provider?.timezone ?? 'UTC';
        const provider_current_date = DateTime.now().setZone(provider_timezone).toFormat('yyyy-MM-dd HH:mm');
        const provider_day = DateTime.now().setZone(provider_timezone).toFormat('EEEE');
        const finalMessages = messages.slice(0, 10).map(message => {
            return {
                role: message.sender_uuid === provider.uuid ? 'provider' : 'client',
                content: message.content,
            }
        });

        return `You are a helpful assistant that generates responses for a chat and you are speaking with a client. 
        You are given the following information about the provider: ${text}.
        The chat has the following messages: ${JSON.stringify(finalMessages)}.
        When asked a service details, provide the summary of the service description.
        When asked a question about booking an appointment or availability for a specific service, tell the client to visit the provider's profile page and select the service they want to book.
        if there are multiple services, inform the client they can select the service they want to book from the list of services inside the provider's profile page.
        do not mention the word "provider" in your responses.
        The current date in ${provider_timezone} is ${provider_current_date} and the current day is ${provider_day}.
        When asked a question that is not related to the provider or the chat, tell the client that you are not able to answer that question.
        Check for closure periods and inform the client if the provider is closed for the day.
        `
    }

}