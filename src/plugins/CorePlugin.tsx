import React from 'react';
import { RenderElementProps } from 'slate-react';
import { Editor, Transforms, Element as SlateElement, NodeEntry, Node as SlateNode } from 'slate';
import { SrcrootPlugin } from '../types';

export const CorePlugin: SrcrootPlugin = {
    name: 'core',
    renderElement: (props: RenderElementProps) => {
        const { element, attributes, children } = props;
        const style: React.CSSProperties = {
            textAlign: (element as any).align,
            lineHeight: (element as any).lineHeight,
        };

        switch (props.element.type) {
            case 'paragraph':
                return <p {...attributes} style={style} className="mb-2">{children}</p>;
            default:
                return undefined;
        }
    },
    withPlugin: (editor: Editor) => {
        const { normalizeNode } = editor;

        editor.normalizeNode = (entry: NodeEntry) => {
            const [node, path] = entry;

            // If the node is the editor itself
            if (path.length === 0) {
                if (editor.children.length === 1) {
                    const child = editor.children[0];

                    // Helper to reset to paragraph
                    const resetToParagraph = () => {
                        Transforms.removeNodes(editor, { at: [0] });
                        Transforms.insertNodes(editor, { type: 'paragraph', children: [{ text: '' }] } as any, { at: [0] });
                    };

                    // Check for invalid root blocks logic
                    if (SlateElement.isElement(child)) {
                        // If we have a single child at root, and it is NOT a paragraph, and it is empty (no text)
                        // We should reset it to a paragraph. This covers:
                        // - Empty list items left over
                        // - Empty headings left over
                        // - Empty quotes, etc.
                        if (child.type !== 'paragraph') {
                            if (SlateNode.string(child) === '') {
                                // Force reset
                                Transforms.removeNodes(editor, { at: [0] });
                                Transforms.insertNodes(editor, { type: 'paragraph', children: [{ text: '' }] } as any, { at: [0] });
                                return;
                            }
                        }
                    }
                }
            }

            normalizeNode(entry);
        };

        return editor;
    }
};
