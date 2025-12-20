import React from 'react';
import { useSlate } from 'slate-react';
import { LuUndo2, LuRedo2 } from 'react-icons/lu';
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
                <LuUndo2 size={18} />
            </ToolbarButton>
            <ToolbarButton onMouseDown={handleRedo} title="Redo (Ctrl+Y)">
                <LuRedo2 size={18} />
            </ToolbarButton>
        </>
    );
};

export const HistoryPlugin: SrcrootPlugin = {
    name: 'history',
    group: 'history',
    ToolbarComponent,
};
