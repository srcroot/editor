import React, { useState, useRef, useEffect } from 'react';
import { Editor, Transforms, Element as SlateElement, Range as SlateRange, Point as SlatePoint } from 'slate';
import { useSlate, useSlateStatic, ReactEditor } from 'slate-react';
import { LuSquareCheck, LuListPlus, LuList, LuListOrdered } from 'react-icons/lu';
import { SrcrootPlugin } from '../types';
import { ToolbarButton } from '../components/Toolbar/Button';
import { ToolbarSelect } from '../components/Toolbar/Select';
import { CheckListItemElement, ToggleListElement } from '../types/slate.d';
import { toggleBlock, isBlockActive } from '../utils/blocks';
import classNames from 'classnames';

export const insertToggleList = (editor: Editor) => {
    const toggle: ToggleListElement = {
        type: 'toggle-list',
        children: [
            {
                type: 'toggle-head',
                children: [{ text: 'Toggle Header' }],
            },
            {
                type: 'toggle-body',
                children: [{ type: 'paragraph', children: [{ text: 'Toggle body content...' }] }],
            },
        ],
    };
    Transforms.insertNodes(editor, toggle);
};

const LIST_STYLES = {
    ordered: [
        { label: 'Decimal (1, 2, 3)', value: 'decimal' },
        { label: 'Lower Alpha (a, b, c)', value: 'lower-alpha' },
        { label: 'Upper Alpha (A, B, C)', value: 'upper-alpha' },
        { label: 'Lower Roman (i, ii, iii)', value: 'lower-roman' },
        { label: 'Upper Roman (I, II, III)', value: 'upper-roman' },
    ],
    unordered: [
        { label: 'Disc', value: 'disc' },
        { label: 'Circle', value: 'circle' },
        { label: 'Square', value: 'square' },
    ]
};

const ListStyleDropdown = ({ type, icon: Icon, title }: { type: 'ordered' | 'unordered', icon: any, title: string }) => {
    const editor = useSlate();
    const blockType = type === 'ordered' ? 'numbered-list' : 'bulleted-list';
    const isActive = isBlockActive(editor, blockType);

    // Determine current list style only if the list is active
    let currentListStyle = type === 'ordered' ? 'decimal' : 'disc';
    if (isActive) {
        const [match] = Editor.nodes(editor, {
            match: n => SlateElement.isElement(n) && n.type === blockType,
        });
        if (match) {
            currentListStyle = (match[0] as any).listStyleType || currentListStyle;
        }
    }

    const handleStyleSelect = (style: string) => {
        if (!isActive) {
            toggleBlock(editor, blockType);
        }
        Transforms.setNodes(
            editor,
            { listStyleType: style } as any,
            { match: n => SlateElement.isElement(n) && n.type === blockType }
        );
    };

    const options = LIST_STYLES[type].map(s => ({
        label: s.label,
        value: s.value,
    }));

    // Find custom label based on active style to show in main button
    const currentLabel = LIST_STYLES[type].find(s => s.value === currentListStyle)?.label;

    return (
        <ToolbarSelect
            value={isActive ? currentListStyle : ''}
            options={options}
            onSelect={handleStyleSelect}
            // Always show the generic title as placeholder; if active, show current style label instead
            placeholder={isActive ? currentLabel : title}
            // Use passed icon
            icon={Icon}
        />
    );
};

// CheckListItem component that can use hooks
const CheckListItem = ({ element, attributes, children }: any) => {
    const editor = useSlateStatic();
    const checked = (element as CheckListItemElement).checked;

    return (
        <div {...attributes} className="flex flex-row items-center space-x-2 my-1">
            <span contentEditable={false} className="mr-2 select-none">
                <input
                    type="checkbox"
                    checked={checked}
                    onChange={(event) => {
                        const path = ReactEditor.findPath(editor, element);
                        const newProperties: Partial<SlateElement> = {
                            checked: event.target.checked,
                        } as any;
                        Transforms.setNodes(editor, newProperties, { at: path });
                    }}
                    className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 border-gray-300 cursor-pointer"
                />
            </span>
            <div className={classNames("flex-1", checked && "line-through text-slate-400")}>
                {children}
            </div>
        </div>
    );
};

const ToolbarComponent = () => {
    const editor = useSlate();
    return (
        <>
            <ListStyleDropdown type="unordered" icon={LuList} title="Bulleted List" />
            <ListStyleDropdown type="ordered" icon={LuListOrdered} title="Numbered List" />
            <ToolbarButton
                active={isBlockActive(editor, 'check-list-item')}
                onMouseDown={(e) => { e.preventDefault(); toggleBlock(editor, 'check-list-item'); }}
                title="To-do List"
            >
                <LuSquareCheck size={18} />
            </ToolbarButton>
            <ToolbarButton
                active={isBlockActive(editor, 'toggle-list')}
                onMouseDown={(e) => { e.preventDefault(); insertToggleList(editor); }}
                title="Toggle List"
            >
                <LuListPlus size={18} />
            </ToolbarButton>
        </>
    );
};

const isListType = (type: string) => ['bulleted-list', 'numbered-list', 'check-list-item', 'list-item', 'toggle-list', 'toggle-head', 'toggle-body'].includes(type);

export const ListPlugin: SrcrootPlugin = {
    name: 'list',
    group: 'structure',
    onKeyDown: (event, editor) => {
        if (event.key === 'Backspace') {
            const { selection } = editor;
            if (selection && SlateRange.isCollapsed(selection)) {
                const match = Editor.above(editor, { match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n) });

                if (match) {
                    const [block, path] = match;
                    const start = Editor.start(editor, path);

                    if (SlatePoint.equals(selection.anchor, start)) {
                        // If it's an empty list item (bullet/numbered)
                        if ((block as any).type === 'list-item') {
                            const parent = Editor.parent(editor, path);
                            // Valid list parent
                            if (parent && SlateElement.isElement(parent[0]) && (parent[0].type === 'bulleted-list' || parent[0].type === 'numbered-list')) {
                                // If empty, unwrap
                                if (Editor.isEmpty(editor, block as any)) {
                                    event.preventDefault();
                                    Transforms.unwrapNodes(editor, {
                                        match: n => SlateElement.isElement(n) && (n.type === 'bulleted-list' || n.type === 'numbered-list'),
                                        split: true,
                                    });
                                    Transforms.setNodes(editor, { type: 'paragraph' } as any);
                                    return;
                                }
                            }
                            // Orphaned list item (no list parent check, or parent is root)
                            else if (Editor.isEmpty(editor, block as any)) {
                                event.preventDefault();
                                Transforms.setNodes(editor, { type: 'paragraph' } as any);
                                return;
                            }
                        }

                        // If it's check list item
                        if ((block as any).type === 'check-list-item' && Editor.isEmpty(editor, block as any)) {
                            event.preventDefault();
                            Transforms.setNodes(editor, { type: 'paragraph' } as any);
                            Transforms.unsetNodes(editor, 'checked' as any); // Remove checked prop
                            return;
                        }

                        // If it's inside toggle, maybe handle that too?
                        // For now focusing on main list types
                    }
                }
            }
        }
    },
    renderElement: (props) => {
        const { element, children, attributes } = props;

        switch (element.type) {
            case 'bulleted-list':
                return <ul {...attributes} style={{ listStyleType: (element as any).listStyleType || 'disc' }} className="pl-6 mb-2">{children}</ul>;
            case 'numbered-list':
                return <ol {...attributes} style={{ listStyleType: (element as any).listStyleType || 'decimal' }} className="pl-6 mb-2">{children}</ol>;
            case 'check-list-item':
                return <CheckListItem element={element} attributes={attributes}>{children}</CheckListItem>;
            case 'toggle-list':
                return (
                    <details {...attributes} className="my-2 border border-slate-200 rounded-md p-2 open:bg-slate-50 transition-colors">
                        {children}
                    </details>
                );
            case 'toggle-head':
                return (
                    <summary {...attributes} className="font-semibold cursor-pointer list-none flex items-center mb-1 outline-none">
                        <span className="mr-2 text-slate-500 text-xs">▼</span>
                        {children}
                    </summary>
                );
            case 'toggle-body':
                return (
                    <div {...attributes} className="pl-6 mt-1 text-slate-600">
                        {children}
                    </div>
                );
            case 'list-item':
                return <li {...attributes}>{children}</li>;
            default:
                return undefined;
        }
    },
    ToolbarComponent,
};
