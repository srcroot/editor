import mammoth from 'mammoth';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import { deserializeHTML } from './html';
import { Descendant, Text } from 'slate';

// Import
export const importDocx = async (arrayBuffer: ArrayBuffer) => {
    const result = await mammoth.convertToHtml({ arrayBuffer });
    return deserializeHTML(result.value);
};

// Export
export const exportDocx = async (nodes: Descendant[]) => {
    const docChildren: any[] = [];

    const serializeNode = (node: Descendant): any => {
        if (Text.isText(node)) {
            return new TextRun({
                text: node.text,
                bold: node.bold,
                italics: node.italic,
                // underline: node.underline ? { type: 'single' } : undefined, // docx type issue workaround if needed
                strike: node.strikethrough,
            });
        }

        const children = node.children.map(serializeNode);

        switch (node.type) {
            case 'heading-one':
                return new Paragraph({
                    children,
                    heading: HeadingLevel.HEADING_1,
                });
            case 'heading-two':
                return new Paragraph({
                    children,
                    heading: HeadingLevel.HEADING_2,
                });
            case 'heading-three':
                return new Paragraph({
                    children,
                    heading: HeadingLevel.HEADING_3,
                });
            case 'bulleted-list':
                // Simplified: Docx lists are handled via properties on Paragraphs, not wrappers.
                // This simple serializer needs to traverse children and apply logic.
                // For now, flattening or just handling paragraphs.
                // A proper docx export is complex. I will handle children as paragraphs.
                return children;
            case 'list-item':
                return new Paragraph({
                    children,
                    bullet: {
                        level: 0,
                    },
                });
            case 'paragraph':
            default:
                return new Paragraph({
                    children,
                });
        }
    };

    // Flatten logic for lists if needed, but for now simple mapping
    nodes.forEach(node => {
        const docNode = serializeNode(node);
        if (Array.isArray(docNode)) {
            docChildren.push(...docNode);
        } else {
            docChildren.push(docNode);
        }
    });

    const doc = new Document({
        sections: [
            {
                properties: {},
                children: docChildren,
            },
        ],
    });

    return Packer.toBlob(doc);
};
