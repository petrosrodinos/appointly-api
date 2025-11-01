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
                "a", "img", "video",
            ],
            allowedAttributes: {
                "*": ["style", "class"],
                a: ["href", "target", "rel"],
                img: ["src", "alt", "title", "width", "height"],
                video: ["src", "controls", "width", "height"],
            },
            allowedSchemes: ["http", "https", "mailto"],
            allowedSchemesByTag: {
                img: ["http", "https", "data"],
                video: ["http", "https"],
            },
            allowedStyles: {
                "*": {
                    "text-align": [/^left$|^right$|^center$|^justify$/],
                    color: [/^#[0-9a-fA-F]{3,6}$|^rgb\(.+\)$|^rgba\(.+\)$/],
                },
            },
            transformTags: {
                // ✅ Safe links — keep placeholders and real URLs
                'a': (tagName, attribs) => {
                    const href = attribs.href || "";

                    // Allow dynamic tags like {{review_link}}
                    const isDynamic = /\{\{.*\}\}/.test(href);

                    if (
                        !isDynamic &&
                        href &&
                        !href.startsWith("http://") &&
                        !href.startsWith("https://") &&
                        !href.startsWith("mailto:")
                    ) {
                        delete attribs.href;
                    }

                    attribs.target = "_blank";
                    attribs.rel = "noopener noreferrer";
                    return { tagName: "a", attribs };
                },

                // ✅ Safe images — keep placeholders and real URLs
                'img': (tagName, attribs) => {
                    const src = attribs.src || "";
                    const isDynamic = /\{\{.*\}\}/.test(src);

                    if (
                        !isDynamic &&
                        src &&
                        !src.startsWith("http://") &&
                        !src.startsWith("https://") &&
                        !src.startsWith("data:image/")
                    ) {
                        delete attribs.src;
                    }

                    return { tagName: "img", attribs };
                },

                // ✅ Safe videos
                'video': (tagName, attribs) => {
                    const src = attribs.src || "";
                    const isDynamic = /\{\{.*\}\}/.test(src);

                    if (
                        !isDynamic &&
                        src &&
                        !src.startsWith("http://") &&
                        !src.startsWith("https://")
                    ) {
                        delete attribs.src;
                    }

                    attribs.controls = "true";
                    return { tagName: "video", attribs };
                },
            },
            selfClosing: ["br", "hr", "img"],
            disallowedTagsMode: "discard",
            nonTextTags: ["style", "script", "textarea", "option"],
        });
    };
}
