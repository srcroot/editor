/**
 * useEditor hook — manages editor instance, value state, and serialization.
 * 
 * @example
 * const { editor, value, setValue, toMarkdown } = useEditor({
 *   initialMarkdown: '# Hello World',
 *   plugins: fullPlugins,
 * });
 * 
 * <SrcrootEditor
 *   editor={editor}
 *   value={value}
 *   onChange={setValue}
 *   plugins={fullPlugins}
 * />
 */

import { useMemo, useState, useCallback } from 'react';
import { createEditor, Descendant } from 'slate';
import { withReact } from 'slate-react';
import { withHistory } from 'slate-history';
import { SrcrootPlugin } from '../types';
import { composePlugins } from '../utils/plugins';
import { serializeMarkdown, deserializeMarkdown } from '../utils/serializer';
import { serializeHTML } from '../utils/serializer';

interface UseEditorOptions {
    /** Plugins to apply to the editor instance. */
    plugins?: SrcrootPlugin[];
    /** Initial content as markdown string. Takes precedence over initialValue. */
    initialMarkdown?: string;
    /** Initial content as Slate Descendant nodes. */
    initialValue?: Descendant[];
}

interface UseEditorReturn {
    /** The Slate editor instance (memoized). */
    editor: ReturnType<typeof createEditor>;
    /** Current editor value as Slate Descendant nodes. */
    value: Descendant[];
    /** Update the editor value. Pass this as onChange to SrcrootEditor. */
    setValue: (value: Descendant[]) => void;
    /** Serialize current value to markdown string. */
    toMarkdown: () => string;
    /** Serialize current value to HTML string. */
    toHTML: () => string;
}

const defaultInitialValue: Descendant[] = [
    { type: 'paragraph', children: [{ text: '' }] } as Descendant,
];

export function useEditor(options: UseEditorOptions = {}): UseEditorReturn {
    const { plugins = [], initialMarkdown, initialValue } = options;

    // Compute initial value from markdown or provided value — only on mount
    const computedInitial = useMemo(() => {
        if (initialMarkdown) {
            try {
                const deserialized = deserializeMarkdown(initialMarkdown);
                // deserializeMarkdown can return an array or single node
                return Array.isArray(deserialized) ? deserialized : [deserialized];
            } catch {
                // Fallback if deserialization fails
                return defaultInitialValue;
            }
        }
        return initialValue || defaultInitialValue;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Intentionally empty — only compute on mount

    const [value, setValue] = useState<Descendant[]>(computedInitial);

    // Create and compose the editor instance — stable across renders
    const editor = useMemo(() => {
        return composePlugins(withHistory(withReact(createEditor())), plugins);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Intentionally empty — editor must remain stable

    const toMarkdown = useCallback(() => {
        return value.map(n => serializeMarkdown(n)).join('');
    }, [value]);

    const toHTML = useCallback(() => {
        return value.map(n => serializeHTML(n)).join('');
    }, [value]);

    return {
        editor,
        value,
        setValue,
        toMarkdown,
        toHTML,
    };
}
