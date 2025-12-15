import React, { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { Editor, Transforms, Element as SlateElement } from 'slate';
import { useSlate, ReactEditor } from 'slate-react';
import { Plus, Type, Heading1, Heading2, Heading3, List, ListOrdered, CheckSquare, ListPlus, Table, Columns, Minus, QrCode, Quote, ChevronDown } from 'lucide-react';
import { SrcrootPlugin } from '../types';
import { ToolbarButton } from '../components/Toolbar/Button';
import { toggleBlock, insertBlock } from '../utils/blocks';
import { insertTable } from './TablePlugin';
import { insertToggleList } from './ListPlugin';
import { insertDivider, insertColumns } from './LayoutPlugin';

const MENU_ITEMS = [
    { label: 'Text', icon: Type, action: (editor: Editor) => insertBlock(editor, 'paragraph') },
    { label: 'Heading 1', icon: Heading1, action: (editor: Editor) => insertBlock(editor, 'heading-one') },
    { label: 'Heading 2', icon: Heading2, action: (editor: Editor) => insertBlock(editor, 'heading-two') },
    { label: 'Heading 3', icon: Heading3, action: (editor: Editor) => insertBlock(editor, 'heading-three') },
    { label: 'Bulleted List', icon: List, action: (editor: Editor) => insertBlock(editor, 'bulleted-list') },
    { label: 'Numbered List', icon: ListOrdered, action: (editor: Editor) => insertBlock(editor, 'numbered-list') },
    { label: 'To-do List', icon: CheckSquare, action: (editor: Editor) => insertBlock(editor, 'check-list-item') },
    { label: 'Toggle List', icon: ListPlus, action: (editor: Editor) => insertToggleList(editor) }, // Keep complex ones for now or update similarly
    { label: 'Table', icon: Table, action: (editor: Editor) => insertTable(editor) },
    { label: '3 Columns', icon: Columns, action: (editor: Editor) => insertColumns(editor) },
    { label: 'Divider', icon: Minus, action: (editor: Editor) => insertDivider(editor) },
    { label: 'Quote', icon: Quote, action: (editor: Editor) => insertBlock(editor, 'quote') },
    { label: 'Code', icon: QrCode, action: (editor: Editor) => insertBlock(editor, 'code') },
];

const ToolbarComponent = () => {
    const editor = useSlate();
    const [isOpen, setIsOpen] = useState(false);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (isOpen && containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            setDropdownPosition({
                top: rect.bottom + 4,
                left: rect.left
            });
        }
    }, [isOpen]);

    return (
        <div className="relative inline-block" ref={containerRef}>
            <ToolbarButton
                active={isOpen}
                onMouseDown={(e) => {
                    e.preventDefault();
                    setIsOpen(!isOpen);
                }}
                title="Insert Block"
            >
                <Plus size={18} />
                <ChevronDown size={18} />
            </ToolbarButton>

            {isOpen && ReactDOM.createPortal(
                <div
                    className="bg-white border border-slate-200 shadow-xl rounded-lg py-1 w-56 max-h-80 overflow-y-auto"
                    style={{
                        position: 'fixed',
                        top: `${dropdownPosition.top}px`,
                        left: `${dropdownPosition.left}px`,
                        zIndex: 9999
                    }}
                >
                    <div className="text-xs font-semibold text-slate-500 px-3 py-2 border-b border-slate-100 mb-1 sticky top-0 bg-white">
                        Insert Block
                    </div>
                    {MENU_ITEMS.map((item) => (
                        <button
                            key={item.label}
                            type="button"
                            className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                            onMouseDown={(e) => {
                                e.preventDefault();
                                item.action(editor);
                                setIsOpen(false);
                            }}
                        >
                            <item.icon size={16} className="text-slate-400" />
                            <span>{item.label}</span>
                        </button>
                    ))}
                </div>,
                document.body
            )}
        </div>
    );
};

export const InsertMenuPlugin: SrcrootPlugin = {
    name: 'insert-menu',
    group: 'insert',
    // No renderElement here, just toolbar actions
    ToolbarComponent,
};
