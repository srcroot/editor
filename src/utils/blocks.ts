import { Editor, Transforms, Element as SlateElement, Path } from 'slate';

const LIST_TYPES = ['numbered-list', 'bulleted-list'];

export const toggleBlock = (editor: Editor, format: string) => {
    const isActive = isBlockActive(editor, format);
    const isList = LIST_TYPES.includes(format);

    Transforms.unwrapNodes(editor, {
        match: n =>
            !Editor.isEditor(n) &&
            SlateElement.isElement(n) &&
            LIST_TYPES.includes(n.type),
        split: true,
    });

    const newProperties: Partial<SlateElement> = {
        type: isActive ? 'paragraph' : isList ? 'list-item' : (format as any),
    };

    Transforms.setNodes<SlateElement>(editor, newProperties);

    if (!isActive && isList) {
        const block = { type: format as any, children: [] };
        Transforms.wrapNodes(editor, block);
    }
};

export const isBlockActive = (editor: Editor, format: string) => {
    const { selection } = editor;
    if (!selection) return false;

    const [match] = Array.from(
        Editor.nodes(editor, {
            at: Editor.unhangRange(editor, selection),
            match: n =>
                !Editor.isEditor(n) && SlateElement.isElement(n) && n.type === format,
        })
    );

    return !!match;
};

export const insertBlock = (editor: Editor, type: string) => {
    const { selection } = editor;
    if (!selection) return;

    // Find the current block to insert after
    const [match] = Editor.nodes(editor, {
        match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n),
        mode: 'lowest', // Find the deepest block
    });

    if (match) {
        const [, path] = match;
        const nextPath = Path.next(path);

        let nodes: any;

        if (type === 'bulleted-list' || type === 'numbered-list') {
            nodes = {
                type,
                children: [
                    {
                        type: 'list-item',
                        children: [{ text: '' }]
                    }
                ]
            };
        } else if (type === 'check-list-item') {
            // Check list item is usually just a block type, maybe inside a list or just standalone?
            // In ListPlugin it is 'check-list-item'.
            // Let's assume standalone for now based on ListPlugin structure not showing a wrapper.
            nodes = {
                type,
                children: [{ text: '' }],
                checked: false
            };
        } else {
            nodes = {
                type,
                children: [{ text: '' }]
            };
        }

        Transforms.insertNodes(editor, nodes, { at: nextPath });

        // Select the new block
        // The path of the inserted node is nextPath.
        // We want to select the start of it.
        // If it is a list, we want to select the text inside the list item.
        // list (nextPath) -> list-item (0) -> text (0)

        let selectPath = nextPath;
        if (type === 'bulleted-list' || type === 'numbered-list') {
            selectPath = [...nextPath, 0, 0]; // Path to text node
        } else {
            selectPath = [...nextPath, 0]; // Path to text node
        }

        // Ensure path exists before selecting (Transforms.insertNodes is synchronous but good practice)
        Transforms.select(editor, Editor.start(editor, selectPath));
    }
};
