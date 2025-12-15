import React from 'react';
import { Transforms } from 'slate';
import { SrcrootPlugin } from '../types';
import { deserializeMarkdown } from '../utils/serializer/markdown';
import { deserializeHTML } from '../utils/serializer/html';

export const MarkdownPastePlugin: SrcrootPlugin = {
    name: 'markdown-paste',
    group: 'insert',
    withPlugin: (editor) => {
        const { insertData } = editor;

        editor.insertData = (data) => {
            // Strategy:
            // 1. Get plain text.
            // 2. Check if it looks like Markdown.
            // 3. If yes, try to deserialize as Markdown.
            // 4. If valid blocks produced, insert them.
            // 5. If not, fallback to HTML or default insertData.

            const text = data.getData('text/plain');
            const html = data.getData('text/html');

            if (text) {
                // Heuristic: Check for markdown characters
                const mdChars = ['#', '*', '-', '>', '[', ']', '```', '`', '_', '~', '|'];
                const hasMd = mdChars.some(char => text.includes(char));

                if (hasMd) {
                    console.log('Markdown detected in plain text');
                    const fragment = deserializeMarkdown(text);
                    console.log('Deserialized fragment:', fragment);
                    if (fragment && Array.isArray(fragment) && fragment.length > 0) {
                        // Check if the fragment is meaningful (i.e. not just the same text wrapped in a paragraph)
                        // If we pasted "**bold**", fragment might be Paragraph(Bold(bold)). Text content is "bold".
                        // Original text is "**bold**".
                        // If fragment text content is different (shorter usually), it probably worked.
                        // Or if fragment has blocks other than paragraph.
                        // Or if fragment has marks.

                        // Helper to check for marks or blocks
                        const isRich = fragment.some(node => {
                            // Check for block-level elements (headings, lists, quotes, code blocks, etc.)
                            if (node.type !== 'paragraph') return true;
                            // If it is a paragraph, check children for marks (bold, italic, inline code, etc.)
                            return node.children.some((child: any) => {
                                return child.bold || child.italic || child.code || child.strikethrough || child.underline;
                            });
                        });

                        // Also check if text content length is different (markdown chars consumed)
                        // e.g. text: "**foo**" (7 chars), fragment text: "foo" (3 chars).
                        // This is a strong signal.
                        const fragmentText = fragment.map((n: any) => n.children?.map((c: any) => c.text).join('') || '').join('\n');
                        const textChanged = fragmentText.trim() !== text.trim();

                        if (isRich || textChanged) {
                            try {
                                Transforms.insertFragment(editor, fragment);
                                return;
                            } catch (e) {
                                // Fallback
                            }
                        }
                    }
                }
            }
            // Handle HTML paste with our custom deserializer
            if (html) {
                const fragment = deserializeHTML(html);
                if (fragment && Array.isArray(fragment) && fragment.length > 0) {
                    try {
                        Transforms.insertFragment(editor, fragment);
                        return;
                    } catch (e) {
                        // Fallback to default
                    }
                }
            }

            insertData(data);
        };

        return editor;
    }
};
