import { ReactNode } from 'react';
import { Editor, Descendant } from 'slate';
import { RenderElementProps, RenderLeafProps } from 'slate-react';

export interface SrcrootPlugin {
    name: string;
    group?: 'history' | 'text' | 'format' | 'color' | 'structure' | 'insert' | 'extra' | 'tools' | string;
    withPlugin?: (editor: Editor) => Editor;
    renderElement?: (props: RenderElementProps) => JSX.Element | undefined;
    renderLeaf?: (props: RenderLeafProps) => JSX.Element | undefined;
    ToolbarComponent?: () => JSX.Element;
    onKeyDown?: (event: React.KeyboardEvent, editor: Editor) => void;
}

export interface SrcrootEditorProps {
    /** Optional pre-created editor instance (e.g. from useEditor hook). */
    editor?: any;
    value?: Descendant[];
    onChange?: (value: Descendant[]) => void;
    plugins?: SrcrootPlugin[];
    readOnly?: boolean;
    placeholder?: string;
    className?: string; // Additional class for container
}
