const sanitizeHtml = require("sanitize-html");

export class SanitizeHtmlUtils {

    static sanitizeHtmlCampaignContent = (html: string) => {
        return sanitizeHtml(html, {
            allowedTags: [
                "p", "b", "i", "u", "em", "strong",
                "ul", "ol", "li",
                "span", "div",
                "br", "hr",
                "h1", "h2", "h3", "h4", "h5", "h6",
            ],
            allowedAttributes: {
                "*": ["style", "class"],
            },
            allowedStyles: {
                "*": {
                    // allow only safe inline styles
                    "text-align": [/^left$|^right$|^center$|^justify$/],
                    color: [/^#[0-9a-fA-F]{3,6}$|^rgb\(.+\)$|^rgba\(.+\)$/],
                },
            },
            allowedClasses: {
                "*": [
                    // Allow Tailwind-style utility classes
                    "font-bold", "italic", "underline",
                    "list-disc", "list-decimal",
                    "list-outside", "ml-2", "ml-4",
                ],
            },
            selfClosing: ["br", "hr"],
            // Prevent malicious scripts or iframes
            disallowedTagsMode: "discard",
            // Optional: remove empty tags
            nonTextTags: ["style", "script", "textarea", "option"],
        });
    }

}
