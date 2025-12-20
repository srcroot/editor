import React from 'react';
import { Editor, Transforms, Element as SlateElement } from 'slate';
import { useSlate } from 'slate-react';
import { LuArrowUpDown } from 'react-icons/lu';
import { SrcrootPlugin } from '../types';
import { ToolbarSelect } from '../components/Toolbar/Select';

const LINE_HEIGHTS = [
    { label: 'Single (1.0)', value: 1.0 },
    { label: '1.15', value: 1.15 },
    { label: '1.5', value: 1.5 },
    { label: 'Double (2.0)', value: 2.0 },
];

const ToolbarComponent = () => {
    const editor = useSlate();

    let currentLineHeight = 1.0;
    const { selection } = editor;
    if (selection) {
        const [node] = Editor.nodes(editor, {
            match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n),
            mode: 'lowest',
        });
        if (node) {
            currentLineHeight = (node[0] as any).lineHeight || 1.0;
        }
    }

    const handleSpacing = (value: number) => {
        Transforms.setNodes(
            editor,
            { lineHeight: value } as any,
            { match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n) }
        );
    };

    return (
        <ToolbarSelect
            value={currentLineHeight}
            options={LINE_HEIGHTS}
            onSelect={handleSpacing}
            icon={LuArrowUpDown}
            placeholder="Line Height"
            renderLabel={(option) => option?.value.toString() || '1.0'}
        />
    );
};

export const SpacingPlugin: SrcrootPlugin = {
    name: 'spacing',
    group: 'format',
    ToolbarComponent,
};
