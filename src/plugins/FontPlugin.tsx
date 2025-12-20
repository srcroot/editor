import React from 'react';
import { Editor, Transforms, Text } from 'slate';
import { useSlate } from 'slate-react';
import { LuType } from 'react-icons/lu';
import { SrcrootPlugin } from '../types';
import { ToolbarSelect } from '../components/Toolbar/Select';
import { NumberInput } from '../components/Toolbar/NumberInput';

// --- Constants ---
const FONT_FAMILIES = [
    { label: 'Sans Serif', value: 'sans-serif', style: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif' },
    { label: 'Serif', value: 'serif', style: 'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif' },
    { label: 'Monospace', value: 'monospace', style: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace' },
    { label: 'Inter', value: 'Inter', style: '"Inter", sans-serif' },
    { label: 'Roboto', value: 'Roboto', style: '"Roboto", sans-serif' },
    { label: 'Open Sans', value: 'Open Sans', style: '"Open Sans", sans-serif' },
];

const DEFAULT_FONT_SIZE = 16;
const MIN_FONT_SIZE = 8;
const MAX_FONT_SIZE = 96;

// --- Helpers ---
const getMark = (editor: Editor, format: string) => {
    const marks: any = Editor.marks(editor);
    return marks ? marks[format] : null;
};

const setFontFamily = (editor: Editor, font: string) => {
    Editor.addMark(editor, 'fontFamily', font);
};

const setFontSize = (editor: Editor, size: number) => {
    Editor.addMark(editor, 'fontSize', size);
};

// --- Toolbar Component ---
const ToolbarComponent = () => {
    const editor = useSlate();

    // Get current state
    const currentFontFamily = getMark(editor, 'fontFamily') || 'sans-serif';
    const currentFontSize = getMark(editor, 'fontSize') || DEFAULT_FONT_SIZE;

    // Find label for current font
    const fontLabel = FONT_FAMILIES.find(f => f.value === currentFontFamily)?.label || 'Font';

    return (
        <div className="flex items-center gap-2">
            {/* Font Family Dropdown */}
            <ToolbarSelect
                value={currentFontFamily}
                options={FONT_FAMILIES}
                onSelect={(val) => setFontFamily(editor, val)}
                icon={LuType}
                placeholder="Font"
                renderLabel={(opt) => opt?.label || 'Font'}
            />

            {/* Font Size Input */}
            <NumberInput
                value={Number(currentFontSize)}
                onChange={(val) => setFontSize(editor, val)}
                min={MIN_FONT_SIZE}
                max={MAX_FONT_SIZE}
                step={1}
                id="font-size-input"
                name="fontSize"
            />
        </div>
    );
};

export const FontPlugin: SrcrootPlugin = {
    name: 'font',
    group: 'format',
    renderLeaf: (props) => {
        let { children, leaf } = props;
        const style: React.CSSProperties = {};

        if (leaf.fontFamily) {
            const fontObj = FONT_FAMILIES.find(f => f.value === leaf.fontFamily);
            style.fontFamily = fontObj ? fontObj.style : leaf.fontFamily;
        }

        if (leaf.fontSize) {
            style.fontSize = `${leaf.fontSize}px`;
        }

        // Apply styles to a wrapper span if there are any font styles
        if (Object.keys(style).length > 0) {
            children = <span style={style}>{children}</span>;
        }

        return <>{children}</>;
    },
    ToolbarComponent,
};
