import React, { useState } from 'react';
import { Editor, Transforms, Text, Element as SlateElement, NodeEntry } from 'slate';
import { SrcrootPlugin } from '../types';
import { RenderElementProps, useSlateStatic } from 'slate-react';
import { LuCopy, LuCheck } from 'react-icons/lu';

export const CodePlugin: SrcrootPlugin = {
    name: 'code',
    group: 'format',
    renderElement: (props: RenderElementProps) => {
        const { element, children, attributes } = props;
        const [copied, setCopied] = useState(false);
        const editor = useSlateStatic();

        if (element.type === 'code') {
            const language = (element as any).language || 'Plain Text';

            const handleCopy = (e: React.MouseEvent) => {
                e.preventDefault();
                const text = element.children.map(n => Text.isText(n) ? n.text : '').join('');
                navigator.clipboard.writeText(text);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            };

            return (
                <div {...attributes} className="relative group my-4 rounded-lg border border-slate-200 bg-slate-50 overflow-hidden">
                    <div className="flex items-center justify-between px-3 py-2 bg-[#f3f4f6] border-b border-slate-200/50 text-xs text-slate-500 select-none">
                        <div className="flex items-center space-x-1">
                            {/* We could add an icon here if we wanted */}
                            <span className="font-medium">{language}</span>
                        </div>
                        <button
                            onClick={handleCopy}
                            className="flex items-center space-x-1 hover:text-slate-900 transition-colors"
                            title="Copy code"
                        >
                            {copied ? <LuCheck size={14} className="text-green-600" /> : <LuCopy size={14} />}
                        </button>
                    </div>
                    <pre className="p-4 overflow-x-auto text-sm font-mono text-slate-800 leading-relaxed bg-[#f3f4f6]">
                        {children}
                    </pre>
                </div>
            );
        }
        return undefined;
    },
    withPlugin: (editor: Editor) => {
        const { normalizeNode } = editor;

        editor.normalizeNode = (entry: NodeEntry) => {
            const [node, path] = entry;

            // Enforce that text nodes inside a code block do not have marks
            if (Text.isText(node)) {
                // Check parent
                const parent = Editor.parent(editor, path);
                if (parent && SlateElement.isElement(parent[0]) && parent[0].type === 'code') {
                    // If text has any marks, strip them
                    const { text, ...marks } = node;
                    if (Object.keys(marks).length > 0) {
                        const newProperties: any = {};
                        for (const key in marks) {
                            newProperties[key] = null; // Unset mark
                        }
                        Transforms.setNodes(editor, newProperties, { at: path });
                        return;
                    }
                }
            }

            normalizeNode(entry);
        };

        return editor;
    }
};
