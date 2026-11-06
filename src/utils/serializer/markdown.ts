import { Text, Descendant } from 'slate';

export const serializeMarkdown = (node: Descendant | Descendant[]): string => {
    if (Array.isArray(node)) {
        return node.map(n => serializeMarkdown(n)).join('');
    }

    if (Text.isText(node)) {
        let string = node.text;
        if (node.bold) string = `**${string}**`;
        if (node.italic) string = `*${string}*`;
        if (node.code) string = `\`${string}\``;
        return string;
    }

    const children = node.children.map(n => serializeMarkdown(n)).join('');

    switch (node.type) {
        case 'quote':
            return `> ${children}\n`;
        case 'paragraph':
            return `${children}\n\n`;
        case 'heading-one':
            return `# ${children}\n`;
        case 'heading-two':
            return `## ${children}\n`;
        case 'heading-three':
            return `### ${children}\n`;
        case 'bulleted-list':
            return `${children}`;
        case 'numbered-list':
            return `${children}`;
        case 'list-item':
            return `- ${children}\n`;
        case 'link':
            return `[${children}](${node.url})`;
        case 'image':
            return `![Image](${node.url})`;
        default:
            return children;
    }
};

// Simple Deserializer (Mockup for now, real one needs a parser like unified/remark)
// implementing full markdown parser from scratch is complex.
// For "batteries included", we should use 'remark-parse' and 'unified'.
// But for now I'll stub it or use a library if user requested "full packed".
// I'll leave deserializer as a TODO or simple fallback, or install `marked` to convert MD -> HTML then use HTML deserializer.
// That is the smartest way: MD -> HTML -> Slate.

import { marked } from 'marked';
import { deserializeHTML } from './html';

export const deserializeMarkdown = (markdown: string) => {
    const html = marked.parse(markdown) as string;
    return deserializeHTML(html);
};
