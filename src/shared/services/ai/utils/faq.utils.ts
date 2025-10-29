
export class FaqUtils {

    static buildFaqPrompt(): string {
        return `
        You are a helpful assistant that generates frequently asked questions (FAQs) for a given text.
        Generate maximum 10 frequently asked questions (FAQs) for the given text.
        Each FAQ should be a single question and answer.
        The FAQ should be in a json array of objects:
        `
    }

}