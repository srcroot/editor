import { Editor, Transforms, Element as SlateElement, Range } from 'slate';
import { LinkElement } from '../types/slate.d';

export const isLinkActive = (editor: Editor) => {
    const [link] = Editor.nodes(editor, {
        match: n =>
            !Editor.isEditor(n) && SlateElement.isElement(n) && n.type === 'link',
    });
    return !!link;
};

export const unwrapLink = (editor: Editor) => {
    Transforms.unwrapNodes(editor, {
        match: n =>
            !Editor.isEditor(n) && SlateElement.isElement(n) && n.type === 'link',
    });
};

export const wrapLink = (editor: Editor, url: string, text?: string) => {
    if (isLinkActive(editor)) {
        unwrapLink(editor);
    }

    const { selection } = editor;
    const isCollapsed = selection && Range.isCollapsed(selection);

    // If text is provided, we always want to insert the link with that text
    // This effectively replaces the selection if there is one
    if (text) {
        const link: LinkElement = {
            type: 'link',
            url,
            children: [{ text }],
        };
        Transforms.insertNodes(editor, link);
        return;
    }

    const link: LinkElement = {
        type: 'link',
        url,
        children: isCollapsed ? [{ text: url }] : [],
    };

    if (isCollapsed) {
        Transforms.insertNodes(editor, link);
    } else {
        Transforms.wrapNodes(editor, link, { split: true });
        Transforms.collapse(editor, { edge: 'end' });
    }
};
