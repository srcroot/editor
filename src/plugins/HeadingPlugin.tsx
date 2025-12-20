import React from 'react';
import { useSlate } from 'slate-react';
import { Editor, Transforms, Range as SlateRange, Element as SlateElement } from 'slate';
import {
    LuHeading1, LuHeading2, LuHeading3, LuHeading4, LuHeading5, LuHeading6,
    LuPilcrow, LuList, LuListOrdered, LuSquareCheck, LuListPlus, LuQuote, LuCode,
    LuType
} from 'react-icons/lu';
import { SrcrootPlugin } from '../types';
import { ToolbarSelect } from '../components/Toolbar/Select';
import { toggleBlock, isBlockActive } from '../utils/blocks';
import { insertToggleList } from './ListPlugin';

const BLOCK_OPTIONS = [
    { label: 'Text', value: 'paragraph', icon: LuPilcrow },
    { label: 'Heading 1', value: 'heading-one', icon: LuHeading1 },
    { label: 'Heading 2', value: 'heading-two', icon: LuHeading2 },
    { label: 'Heading 3', value: 'heading-three', icon: LuHeading3 },
    { label: 'Heading 4', value: 'heading-four', icon: LuHeading4 },
    { label: 'Heading 5', value: 'heading-five', icon: LuHeading5 },
    { label: 'Heading 6', value: 'heading-six', icon: LuHeading6 },
    { label: 'Bulleted list', value: 'bulleted-list', icon: LuList },
    { label: 'Numbered list', value: 'numbered-list', icon: LuListOrdered },
    { label: 'To-do list', value: 'check-list-item', icon: LuSquareCheck },
    { label: 'Toggle list', value: 'toggle-list', icon: LuListPlus },
    { label: 'Quote', value: 'quote', icon: LuQuote },
    { label: 'Code', value: 'code', icon: LuCode },
    { label: 'Code block', value: 'pre', icon: LuCode },
];

const ToolbarComponent = () => {
    const editor = useSlate();

    // Determine current block type
    let currentValue = 'paragraph';
    for (const option of BLOCK_OPTIONS) {
        if (option.value === 'paragraph') continue; // Default
        if (isBlockActive(editor, option.value)) {
            currentValue = option.value;
            break;
        }
    }

    const handleSelect = (value: string) => {
        if (value === 'toggle-list') {
            insertToggleList(editor);
        } else {
            toggleBlock(editor, value);
        }
    };

    return (
        <ToolbarSelect
            value={currentValue}
            options={BLOCK_OPTIONS}
            onSelect={handleSelect}
            // If Text, maybe show Type icon? Or stick to Pilcrow defined in options.
            // ToolbarSelect shows option.label and option.icon automatically if matched.
            placeholder="Turn into"
        />
    );
};

export const HeadingPlugin: SrcrootPlugin = {
    name: 'heading', // Acts as 'Block Type' plugin
    group: 'structure',
    onKeyDown: (event, editor) => {
        if (event.key === 'Backspace') {
            const { selection } = editor;

            if (selection && SlateRange.isCollapsed(selection)) {
                // Check if current block is empty heading or quote
                const match = Editor.above(editor, { match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n) });

                if (match) {
                    const [block, path] = match;

                    if (['heading-one', 'heading-two', 'heading-three', 'heading-four', 'heading-five', 'heading-six', 'quote'].includes((block as any).type)) {
                        if (Editor.isEmpty(editor, block as any)) {
                            // If empty and backspace pressed, convert to paragraph
                            event.preventDefault();
                            Transforms.setNodes(editor, { type: 'paragraph' } as any);
                        }
                    }
                }
            }
        }
    },
    renderElement: (props) => {
        const { element, children, attributes } = props;
        const style: React.CSSProperties = {
            textAlign: (element as any).align,
            lineHeight: (element as any).lineHeight,
        };

        switch (element.type) {
            case 'heading-one':
                return <h1 {...attributes} style={style} className="text-3xl font-bold mb-4 mt-6">{children}</h1>;
            case 'heading-two':
                return <h2 {...attributes} style={style} className="text-2xl font-bold mb-3 mt-5">{children}</h2>;
            case 'heading-three':
                return <h3 {...attributes} style={style} className="text-xl font-bold mb-2 mt-4">{children}</h3>;
            case 'heading-four':
                return <h4 {...attributes} style={style} className="text-lg font-bold mb-2 mt-4">{children}</h4>;
            case 'heading-five':
                return <h5 {...attributes} style={style} className="text-base font-bold mb-2 mt-3 text-slate-700">{children}</h5>;
            case 'heading-six':
                return <h6 {...attributes} style={style} className="text-sm font-bold mb-2 mt-3 text-slate-600 uppercase tracking-wide">{children}</h6>;
            case 'quote':
                return (
                    <blockquote {...attributes} style={style} className="border-l-4 border-indigo-500 pl-4 py-1 my-4 italic text-slate-700 bg-slate-50/50 rounded-r">
                        {children}
                    </blockquote>
                );
            case 'code':
                return (
                    <code {...attributes} className="bg-slate-100 text-slate-800 p-4 rounded-lg my-4 overflow-x-auto font-mono text-sm max-w-full">
                        {children}
                    </code>
                );
            case 'pre':
                return (
                    <pre {...attributes} className="bg-slate-900 text-slate-50 p-4 rounded-lg my-4 overflow-x-auto font-mono text-sm max-w-full">
                        {children}
                    </pre>
                );
            default:
                return undefined;
        }
    },
    ToolbarComponent,
};
