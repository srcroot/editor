import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { createEditor, Descendant } from 'slate';
import { Slate, Editable, withReact, RenderElementProps, RenderLeafProps, ReactEditor } from 'slate-react';
import { withHistory } from 'slate-history';
import { SrcrootEditorProps } from '../types';
import { composePlugins, createRenderElement, createRenderLeaf } from '../utils/plugins';
import { Toolbar } from './Toolbar';
import { CorePlugin } from '../plugins/CorePlugin';
import classNames from 'classnames';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { DraggableBlock } from './DraggableBlock'; // Import DraggableBlock

// import '../index.css';

const initialValue: Descendant[] = [
    {
        type: 'paragraph',
        children: [{ text: 'Start typing...' }],
    },
];

export const SrcrootEditor: React.FC<SrcrootEditorProps> = ({
    editor: externalEditor,
    value,
    onChange,
    plugins = [],
    readOnly = false,
    placeholder = 'Type something...',
    className,
}) => {
    // Combine internal plugins with user plugins
    const allPlugins = useMemo(() => [CorePlugin, ...plugins], [plugins]);

    // Use externally provided editor or create one internally
    const internalEditor = useMemo(() => {
        return composePlugins(withHistory(withReact(createEditor())), allPlugins);
    }, [allPlugins]);

    const editor = externalEditor || internalEditor;

    // Handle uncontrolled state if value is not provided
    const [internalValue, setInternalValue] = useState<Descendant[]>(initialValue);
    const actualValue = (value || internalValue) as Descendant[];

    const handleChange = useCallback((newValue: Descendant[]) => {
        // Force a new reference to ensure consumers (like React Hook Form) detect the change
        const valueToEmit = [...newValue];
        if (onChange) {
            onChange(valueToEmit);
        } else {
            setInternalValue(valueToEmit);
        }
    }, [onChange]);

    const renderElement = useCallback(
        (props: RenderElementProps) => {
            const element = createRenderElement(allPlugins)(props);
            const rendered = element || <p {...props.attributes} className="mb-2">{props.children}</p>; // Fallback

            // Apply DraggableBlock wrapper only to top-level elements
            // We can check path length to determine if it is top-level.
            // But RenderElementProps doesn't give path directly without lookup.
            // A simple heuristic for now is to wrap everything.
            // However, wrapping inline elements or nested lists might be weird.
            // IMPORTANT: In Slate, the Editor's immediate children are the top-level blocks.
            // We should only wrap if the element is a direct child of the editor.

            // To be safe and simple for this request "editor will have block... everything inside block",
            // we will wrap all elements rendered by renderElement at the top level.
            // But since 'renderElement' is recursive, we need to know depth.
            // Slate passes 'element' prop.

            // We can use useSlateStatic inside renderElement? No, hooks rules.
            // Props doesn't provide path.
            // But we can check `props.element` type or referential equality with editor.children?
            // No referential check is expensive.

            // Let's assume most plugins render blocks.
            // Ideally we check if it is a block element.
            // For now, let's wrap everything. Slate handles nested renders.
            // Wait, if I wrap a list item, can I drag it out?
            // The prompt says "editor will have block... everything added inside block".
            // It implies a Notion-like structure where everything is a block.

            // Let's try wrapping ALL rendered elements.
            // Only wrap if it is a top-level block
            let path;
            if (props.element) { // Changed 'element' to 'props.element' as findPath expects a Slate Node
                try {
                    path = ReactEditor.findPath(editor, props.element);
                } catch (e) {
                    // If path not found (e.g. static rendering), fallback
                }
            }

            if (path && path.length === 1) {
                return (
                    <DraggableBlock element={props.element}>
                        {rendered}
                    </DraggableBlock>
                );
            }
            return rendered;
        },
        [allPlugins]
    );

    const renderLeaf = useCallback(
        (props: RenderLeafProps) => {
            const leafChildren = createRenderLeaf(allPlugins)(props);
            return <span {...props.attributes}>{leafChildren}</span>;
        },
        [allPlugins]
    );

    // Auto-focus editor on mount and keep focus
    useEffect(() => {
        if (!readOnly) {
            try {
                ReactEditor.focus(editor);
            } catch (e) {
                // Ignore focus errors
            }
        }
    }, [editor, readOnly]);

    return (
        <DndProvider backend={HTML5Backend}>
            {/* Slate requires initialValue. value prop is not supported in this version. */}
            <Slate editor={editor} initialValue={actualValue} onChange={handleChange}>
                <div
                    className={classNames('srcroot-editor', className)}
                    onMouseDown={(e) => {
                        // Keep editor focused when clicking anywhere in the editor
                        if (!readOnly && e.target !== e.currentTarget) {
                            setTimeout(() => {
                                try {
                                    ReactEditor.focus(editor);
                                } catch (e) {
                                    // Ignore focus errors
                                }
                            }, 0);
                        }
                    }}
                >
                    {!readOnly && <Toolbar plugins={allPlugins} />}
                    <div className="srcroot-editor__content">
                        <Editable
                            readOnly={readOnly}
                            placeholder={placeholder}
                            renderElement={renderElement}
                            renderLeaf={renderLeaf}
                            className="srcroot-editable"
                            autoFocus
                        />
                    </div>
                </div>
            </Slate>
        </DndProvider >
    );
};
