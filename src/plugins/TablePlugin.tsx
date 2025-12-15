import React, { useState, useRef, useEffect } from 'react';
import { Editor, Transforms, Element as SlateElement, Range, Point } from 'slate';
import { useSlate, ReactEditor } from 'slate-react';
import { Table, Trash, Columns, Check, MoreVertical } from 'lucide-react';
import { SrcrootPlugin } from '../types';
import { ToolbarButton } from '../components/Toolbar/Button';
import { TableElement, TableRowElement, TableCellElement } from '../types/slate.d';
import classNames from 'classnames';

export const insertTable = (editor: Editor, rows = 3, cols = 3) => {
    const table: TableElement = {
        type: 'table',
        children: Array.from({ length: rows }, () => ({
            type: 'table-row',
            children: Array.from({ length: cols }, () => ({
                type: 'table-cell',
                children: [{ text: '' }]
            }) as TableCellElement)
        }) as TableRowElement)
    };

    // Insert a new paragraph after the table for continuity
    const paragraph = { type: 'paragraph', children: [{ text: '' }] } as any;

    Transforms.insertNodes(editor, [table, paragraph]);
};

// ... Actions and Hooks for modifying table structure will be added ...

const TableGridSelector = ({ onSelect }: { onSelect: (rows: number, cols: number) => void }) => {
    const [hover, setHover] = useState<{ r: number, c: number } | null>(null);

    return (
        <div className="p-3 w-64">
            <div className="flex justify-between items-center mb-2 text-xs text-slate-500">
                <span className="font-medium">Insert Table</span>
                <span>{hover ? `${hover.c + 1} x ${hover.r + 1}` : 'Select size'}</span>
            </div>
            <div className="grid grid-cols-10 gap-1 p-1 bg-slate-50 border border-slate-200 rounded cursor-pointer"
                onMouseLeave={() => setHover(null)}>
                {Array.from({ length: 100 }).map((_, i) => {
                    const r = Math.floor(i / 10);
                    const c = i % 10;
                    const isActive = hover && r <= hover.r && c <= hover.c;
                    return (
                        <div
                            key={i}
                            className={classNames(
                                "w-4 h-4 border border-slate-300 rounded-sm transition-colors",
                                isActive ? "bg-indigo-500 border-indigo-600" : "bg-white"
                            )}
                            onMouseEnter={() => setHover({ r, c })}
                            onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                                onSelect(r + 1, c + 1);
                            }}
                        />
                    );
                })}
            </div>
        </div>
    );
};

// Table Actions Menu Component (Toolbar Extension)
const TableActions = () => {
    const editor = useSlate();
    // Simplified detection if selection is in table
    // Real implementation needs to verify selection path
    return null; // Placeholder for now, typically rendered via floating toolbar or context
};

const ToolbarComponent = () => {
    const editor = useSlate();
    const [isOpen, setIsOpen] = useState(false);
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

    return (
        <div className="relative inline-block" ref={containerRef}>
            <ToolbarButton
                active={isOpen}
                onMouseDown={(e) => {
                    e.preventDefault();
                    setIsOpen(!isOpen);
                }}
                title="Insert Table"
            >
                <Table size={18} />
            </ToolbarButton>

            {isOpen && (
                <div className="absolute top-full mt-1 left-0 bg-white border border-slate-200 shadow-xl rounded-lg z-50">
                    <TableGridSelector onSelect={(r, c) => {
                        insertTable(editor, r, c);
                        setIsOpen(false);
                    }} />
                </div>
            )}
        </div>
    );
};

export const TablePlugin: SrcrootPlugin = {
    name: 'table',
    group: 'insert',
    renderElement: (props) => {
        const { element, children, attributes } = props;
        switch (element.type) {
            case 'table':
                return (
                    <div className="my-4 overflow-x-auto">
                        <table {...attributes} className="min-w-full border-collapse border border-slate-300 table-fixed">
                            {/* Styling improvements can be added here */}
                            <tbody>{children}</tbody>
                        </table>
                    </div>
                );
            case 'table-row':
                return <tr {...attributes}>{children}</tr>;
            case 'table-cell':
                return (
                    <td {...attributes} className="border border-slate-300 p-2 min-w-[50px] align-top relative group">
                        {children}
                    </td>
                );
            default:
                return undefined;
        }
    },
    ToolbarComponent,
    withPlugin: (editor) => {
        const { deleteBackward, deleteForward, insertBreak } = editor;
        editor.deleteBackward = (unit) => {
            const { selection } = editor;
            if (selection && Range.isCollapsed(selection)) {
                const [cell] = Editor.nodes(editor, { match: n => SlateElement.isElement(n) && n.type === 'table-cell' });
                if (cell) {
                    const [, cellPath] = cell;
                    const start = Editor.start(editor, cellPath);
                    if (Point.equals(selection.anchor, start)) return;
                }
            }
            deleteBackward(unit);
        };
        return editor;
    }
};
