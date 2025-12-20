import React from 'react';
import { Editor, Transforms, Element as SlateElement } from 'slate';
import { useSlate, ReactEditor, useReadOnly } from 'slate-react';
import { LuMinus, LuColumns3 } from 'react-icons/lu';
import { SrcrootPlugin } from '../types';
import { ToolbarButton } from '../components/Toolbar/Button';
import { DividerElement, ColumnGroupElement, ColumnElement } from '../types/slate.d';

export const insertDivider = (editor: Editor) => {
    const divider: DividerElement = { type: 'divider', children: [{ text: '' }] };
    Transforms.insertNodes(editor, divider);
    Transforms.insertNodes(editor, { type: 'paragraph', children: [{ text: '' }] } as any);
};

export const insertColumns = (editor: Editor) => {
    const columns: ColumnGroupElement = {
        type: 'column-group',
        children: [
            { type: 'column', children: [{ type: 'paragraph', children: [{ text: 'Column 1' }] }] },
            { type: 'column', children: [{ type: 'paragraph', children: [{ text: 'Column 2' }] }] },
            { type: 'column', children: [{ type: 'paragraph', children: [{ text: 'Column 3' }] }] },
        ],
    };
    Transforms.insertNodes(editor, columns);
    Transforms.insertNodes(editor, { type: 'paragraph', children: [{ text: '' }] } as any);
};

const ToolbarComponent = () => {
    const editor = useSlate();

    return (
        <>
            <ToolbarButton
                onMouseDown={(e) => { e.preventDefault(); insertDivider(editor); }}
                title="Divider"
            >
                <LuMinus size={18} />
            </ToolbarButton>
            <ToolbarButton
                onMouseDown={(e) => { e.preventDefault(); insertColumns(editor); }}
                title="3 Columns"
            >
                <LuColumns3 size={18} />
            </ToolbarButton>
        </>
    );
};

export const LayoutPlugin: SrcrootPlugin = {
    name: 'layout',
    group: 'structure',
    renderElement: (props) => {
        const { element, children, attributes } = props;

        switch (element.type) {
            case 'divider':
                return (
                    <div {...attributes} contentEditable={false} className="py-2">
                        <hr className="border-t border-slate-300" />
                        {children}
                    </div>
                );
            case 'column-group':
                return (
                    <div {...attributes} className="grid grid-cols-3 gap-4 my-4">
                        {children}
                    </div>
                );
            case 'column':
                return (
                    <div {...attributes} className="border border-dashed border-slate-200 p-2 rounded">
                        {children}
                    </div>
                );
            default:
                return undefined;
        }
    },
    ToolbarComponent,
};
