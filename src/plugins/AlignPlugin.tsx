import React, { useState, useRef, useEffect } from 'react';
import { Editor, Transforms, Element as SlateElement } from 'slate';
import { useSlate } from 'slate-react';
import { LuAlignLeft, LuAlignCenter, LuAlignRight, LuAlignJustify, LuChevronDown, LuCheck } from 'react-icons/lu';
import { SrcrootPlugin } from '../types';
import { ToolbarSelect } from '../components/Toolbar/Select';
import { ToolbarButton } from '../components/Toolbar/Button';
import classNames from 'classnames';

const ALIGN_OPTIONS = [
    { label: 'Align Left', value: 'left', icon: LuAlignLeft },
    { label: 'Align Center', value: 'center', icon: LuAlignCenter },
    { label: 'Align Right', value: 'right', icon: LuAlignRight },
    { label: 'Justify', value: 'justify', icon: LuAlignJustify },
];

const ToolbarComponent = () => {
    const editor = useSlate();

    // Get current alignment
    let currentAlign = 'left'; // Default
    const { selection } = editor;
    if (selection) {
        // Find the block node at the current selection
        const [node] = Editor.nodes(editor, {
            match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n),
            mode: 'lowest',
        });
        if (node) {
            currentAlign = (node[0] as any).align || 'left';
        }
    }

    const handleAlign = (align: string) => {
        Transforms.setNodes(
            editor,
            { align } as any,
            { match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n) }
        );
    };

    return (
        <ToolbarSelect
            value={currentAlign}
            options={ALIGN_OPTIONS}
            onSelect={handleAlign}
            icon={ALIGN_OPTIONS.find(opt => opt.value === currentAlign)?.icon}
            placeholder="Align"
        />
    );
};

export const AlignPlugin: SrcrootPlugin = {
    name: 'align',
    group: 'format',
    ToolbarComponent,
};
