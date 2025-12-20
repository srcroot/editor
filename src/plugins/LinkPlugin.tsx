import React from 'react';
import { useSlate, ReactEditor } from 'slate-react';
import { Transforms, Editor } from 'slate';
import { LuLink2, LuLink2Off } from 'react-icons/lu';
import { SrcrootPlugin } from '../types';
import { ToolbarButton } from '../components/Toolbar/Button';
import { isLinkActive, unwrapLink, wrapLink } from '../utils/links';
import { LinkModal } from '../components/LinkModal';

const ToolbarComponent = () => {
    const editor = useSlate();
    const active = isLinkActive(editor);
    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [savedSelection, setSavedSelection] = React.useState(editor.selection);
    const [initialText, setInitialText] = React.useState('');

    const handleLink = (e: React.MouseEvent) => {
        e.preventDefault();
        if (active) {
            unwrapLink(editor);
        } else {
            setSavedSelection(editor.selection);

            // Capture currently selected text
            if (editor.selection) {
                try {
                    const text = Editor.string(editor, editor.selection);
                    setInitialText(text);
                } catch (e) {
                    setInitialText('');
                }
            } else {
                setInitialText('');
            }

            setIsModalOpen(true);
        }
    };

    const handleSaveLink = (url: string, text?: string) => {
        // Restore selection
        if (savedSelection) {
            Transforms.select(editor, savedSelection);
        }

        // Ensure focus is back on editor
        ReactEditor.focus(editor);

        if (url) {
            // If text to display is empty, use the link itself
            wrapLink(editor, url, text || url);
        }
        setIsModalOpen(false);
    };

    return (
        <>
            <ToolbarButton
                active={active}
                onMouseDown={handleLink}
                title={active ? 'Remove Link' : 'Insert Link'}
            >
                {active ? <LuLink2Off size={18} /> : <LuLink2 size={18} />}
            </ToolbarButton>

            <LinkModal
                isOpen={isModalOpen}
                initialText={initialText}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveLink}
            />
        </>
    );
};

export const LinkPlugin: SrcrootPlugin = {
    name: 'link',
    group: 'insert',
    renderElement: ({ attributes, children, element }) => {
        switch (element.type) {
            case 'link':
                return (
                    <a {...attributes} href={element.url} className="text-blue-600 hover:underline cursor-pointer">
                        {children}
                    </a>
                );
            default:
                return undefined;
        }
    },
    renderLeaf: undefined, // Links are elements in this implementation
    ToolbarComponent,
    withPlugin: (editor) => {
        const { isInline } = editor;
        editor.isInline = (element: any) => {
            return element.type === 'link' ? true : isInline(element);
        };
        return editor;
    }
};
