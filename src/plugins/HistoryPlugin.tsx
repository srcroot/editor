import React from 'react';
import { useSlate } from 'slate-react';
import { Undo2, Redo2 } from 'lucide-react';
import { SrcrootPlugin } from '../types';
import { ToolbarButton } from '../components/Toolbar/Button';

const ToolbarComponent = () => {
    const editor = useSlate();

    const handleUndo = (e: React.MouseEvent) => {
        e.preventDefault();
        (editor as any).undo();
    };

    const handleRedo = (e: React.MouseEvent) => {
        e.preventDefault();
        (editor as any).redo();
    };

    return (
        <>
            <ToolbarButton onMouseDown={handleUndo} title="Undo (Ctrl+Z)">
                <Undo2 size={18} />
            </ToolbarButton>
            <ToolbarButton onMouseDown={handleRedo} title="Redo (Ctrl+Y)">
                <Redo2 size={18} />
            </ToolbarButton>
        </>
    );
};

export const HistoryPlugin: SrcrootPlugin = {
    name: 'history',
    group: 'history',
    ToolbarComponent,
};
