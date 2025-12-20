import React from 'react';
import { Editor, Transforms, Text } from 'slate';
import { useSlate } from 'slate-react';
import { LuBold, LuItalic, LuUnderline, LuCode, LuStrikethrough } from 'react-icons/lu';
import { SrcrootPlugin } from '../types';
import { ToolbarButton } from '../components/Toolbar/Button';
import isHotkey from 'is-hotkey';

const HOTKEYS: Record<string, string> = {
    'mod+b': 'bold',
    'mod+i': 'italic',
    'mod+u': 'underline',
    'mod+`': 'code',
    'mod+s': 'strikethrough',
};

const toggleMark = (editor: Editor, format: string) => {
    const isActive = isMarkActive(editor, format);

    if (isActive) {
        Editor.removeMark(editor, format);
    } else {
        Editor.addMark(editor, format, true);
    }
};

const isMarkActive = (editor: Editor, format: string) => {
    const marks: any = Editor.marks(editor);
    return marks ? marks[format] === true : false;
};

const ToolbarComponent = () => {
    const editor = useSlate();

    const formats = [
        { format: 'bold', icon: <LuBold size={18} />, title: 'Bold (Msg+B)' },
        { format: 'italic', icon: <LuItalic size={18} />, title: 'Italic (Msg+I)' },
        { format: 'underline', icon: <LuUnderline size={18} />, title: 'Underline (Msg+U)' },
        { format: 'strikethrough', icon: <LuStrikethrough size={18} />, title: 'Strikethrough (Msg+S)' },
        { format: 'code', icon: <LuCode size={18} />, title: 'Code (Msg+`)' },
    ];

    return (
        <>
            {formats.map(({ format, icon, title }) => (
                <ToolbarButton
                    key={format}
                    active={isMarkActive(editor, format)}
                    onMouseDown={(event) => {
                        event.preventDefault();
                        toggleMark(editor, format);
                    }}
                    title={title}
                >
                    {icon}
                </ToolbarButton>
            ))}
        </>
    );
};

export const FormatPlugin: SrcrootPlugin = {
    name: 'format',
    group: 'format',
    renderLeaf: (props) => {
        let { children } = props;
        if (props.leaf.bold) children = <strong>{children}</strong>;
        if (props.leaf.italic) children = <em>{children}</em>;
        if (props.leaf.underline) children = <u>{children}</u>;
        if (props.leaf.strikethrough) children = <s>{children}</s>;
        if (props.leaf.code) children = <code>{children}</code>;

        // Important: We do NOT wrap in span {...attributes} here anymore.
        // We just return the modified children.
        // The main Editor component will wrap everything in the final leaf span.
        return <>{children}</>;
    },
    ToolbarComponent,
    onKeyDown: (event, editor) => {
        for (const hotkey in HOTKEYS) {
            if (isHotkey(hotkey, event as any)) {
                event.preventDefault();
                const mark = HOTKEYS[hotkey];
                toggleMark(editor, mark);
            }
        }
    },
};
