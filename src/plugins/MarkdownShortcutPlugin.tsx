import { Editor, Transforms, Range, Point, Element as SlateElement } from 'slate';
import { SrcrootPlugin } from '../types';

const BLOCK_SHORTCUTS: Record<string, string> = {
    '*': 'bulleted-list',
    '-': 'bulleted-list',
    '+': 'bulleted-list',
    '>': 'quote',
    '#': 'heading-one',
    '##': 'heading-two',
    '###': 'heading-three',
    '1.': 'numbered-list',
};

export const MarkdownShortcutPlugin: SrcrootPlugin = {
    name: 'markdown-shortcut',
    group: 'utility',
    onKeyDown: (event, editor) => {
        const { selection } = editor;

        if (selection && Range.isCollapsed(selection)) {
            const { anchor } = selection;
            const block = Editor.above(editor, { match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n) });
            const path = block ? block[1] : [];

            const { nativeEvent } = event;
            if (nativeEvent.isComposing) {
                return;
            }

            if (event.key === ' ' || event.key === 'Enter') { // Only trigger on space or enter
                const start = Editor.start(editor, path);
                const range = { anchor, focus: start };
                const beforeText = Editor.string(editor, range);

                // CODE FENCE SHORTCUT (```lang)
                const fenceMatch = beforeText.match(/^\s*```(\w+)?$/);
                if (fenceMatch) {
                    (window as any).LAST_FENCE_MATCH = fenceMatch;
                    event.preventDefault();
                    const language = fenceMatch[1] || 'Plain Text';

                    // Delete the shortcut text (the ```lang part)
                    Transforms.select(editor, range);
                    Transforms.delete(editor);

                    // Convert the current block (which is now empty or contains other text?) to a code block
                    // We target the block at 'path'
                    Transforms.setNodes(
                        editor,
                        { type: 'code', language } as any,
                        { at: path }
                    );

                    return;
                }

                // Inline Shortcuts Logic
                // Bold: **text** or __text__
                // Italic: *text* or _text_
                // Code: `text`
                // Strikethrough: ~~text~~

                // We need to capture the text BEFORE the cursor
                // We use regex to match the pattern at the END of the string.

                // Bold
                const boldMatch = beforeText.match(/(\*\*|__)(.*?)\1$/);
                // Italic - Careful not to match bold indicators.
                // We handle bold first.
                const italicMatch = beforeText.match(/(\*|_)(.*?)\1$/);
                const codeMatch = beforeText.match(/(`)(.*?)\1$/);
                const strikeMatch = beforeText.match(/(~~)(.*?)\1$/);

                // Helper to apply formatting
                const applyMark = (match: RegExpMatchArray, format: string) => {
                    const [fullMatch, delimiter, content] = match;
                    if (!content) return false; // Empty content

                    // Calculate range of the full match
                    // We need to find where this match starts in the text node
                    // But Slate selection works with points.
                    // simpler: delete the full match text, insert the content text, select it, add mark, collapse.

                    // Wait, that breaks history/undo slightly if not careful.
                    // Better: Select the range of the match.
                    // Remove the delimiters ?? 
                    // Slate way:
                    // 1. Delete the trailing delimiter
                    // 2. Select the content
                    // 3. Add mark
                    // 4. Delete the leading delimiter
                    // 5. Collapse

                    // Let's find the exact range of the match.
                    const matchLength = fullMatch.length;
                    const matchStartOffset = beforeText.length - matchLength;

                    // Calculate start point using Editor.after
                    const matchStartPoint = Editor.after(editor, start, { distance: matchStartOffset });
                    const matchEndPoint = anchor; // current cursor

                    if (!matchStartPoint) return false;

                    const matchRange = { anchor: matchStartPoint, focus: matchEndPoint };

                    // Prevent default space/enter if we handled it?
                    // Usually we want to keep the space if it was space.
                    // But if it was `**bold** ` -> `bold ` (bolded).
                    // Yes, we keep the trigger character usually, OR we consume it as the "trigger".
                    // Standard GDocs/Notion: **bold**<space> -> **bold** turns into bolded text, space remains.
                    // Actually, the asterisks disappear.

                    event.preventDefault();

                    // Delete the whole thing and replace with styled text? 
                    // Or precise surgery.
                    // Precise surgery is better for history.

                    // We need points for delimiters.
                    // Start Delimiter: from matchStartPoint
                    const startDelimEnd = Editor.after(editor, matchStartPoint, { distance: delimiter.length });
                    if (!startDelimEnd) return false;

                    // End Delimiter: from anchor backwards? No, from (anchor - delimiter)
                    // We know the match ends at anchor.
                    // So end delimiter starts at (matchLength - delimiterLength) from matchStartPoint?
                    // Or just look at offsets relative to matchStartPoint.

                    // 1. Delete End Delimiter
                    // It is at the end of the matchRange.
                    // matchRange.focus is anchor.
                    // We need point before anchor by delimiter length.
                    // But wait, `anchor` includes potential messy history of deletions? No, current state.

                    // Let's use Editor.before from anchor
                    const endDelimStart = Editor.before(editor, anchor, { distance: delimiter.length });
                    if (!endDelimStart) return false;

                    Transforms.delete(editor, { at: { anchor: endDelimStart, focus: anchor } });

                    // 2. Delete Start Delimiter
                    Transforms.delete(editor, { at: { anchor: matchStartPoint, focus: startDelimEnd } });

                    // Now the text is just "content".
                    // The cursor IS NOW at the end of Content?
                    // We deleted X chars from end, and Y chars from start.
                    // We need to select the content.
                    // Content starts at matchStartPoint (since we deleted start delimiter at matchStartPoint).
                    // Content length is matchLength - 2*delimiter.

                    const contentEnd = Editor.after(editor, matchStartPoint, { distance: matchLength - 2 * delimiter.length });
                    if (!contentEnd) return false;

                    Transforms.select(editor, { anchor: matchStartPoint, focus: contentEnd });
                    editor.addMark(format, true);

                    // Collapse to end
                    Transforms.collapse(editor, { edge: 'focus' });

                    // Reset marks so next text isn't bold
                    editor.removeMark(format);

                    // Insert the space if that was the trigger
                    if (event.key === ' ') {
                        editor.insertText(' ');
                    }
                    return true;
                };

                if (boldMatch) {
                    if (applyMark(boldMatch, 'bold')) return;
                }

                if (strikeMatch) { // Check strikethrough before italic to avoid * vs ~~ confusion if similar (unlikely)
                    if (applyMark(strikeMatch, 'strikethrough')) return;
                }

                if (italicMatch) {
                    // Check if it's actually part of a list bullet like `* `
                    // The regex `(\*|_)(.*?)\1$` requires a closing delimiter.
                    // A list bullet `* ` has no closing `*`. 
                    // So we are safe? `* text *`
                    if (applyMark(italicMatch, 'italic')) return;
                }

                if (codeMatch) {
                    if (applyMark(codeMatch, 'code')) return;
                }
            }


            // BLOCK SHORTCUTS
            // Only trigger at the START of the block.


            // Simple check: get range from start of block to cursor
            // const block = Editor.above(editor, { match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n) }); // already got this above
            if (!block) return; // Should allow inline marks even if block is weird? But we need path.

            // const path = block[1]; // already got this
            const start = Editor.start(editor, path);
            const range = { anchor, focus: start };
            const beforeText = Editor.string(editor, range);

            // If we are NOT at the start (meaning beforeText is long), we shouldn't trigger block shortcuts
            // Except maybe they typed `> ` at the start.
            // But if they typed `text > `, it's not a quote block.
            // So we check if `beforeText` EXACTLY matches a shortcut + trigger.

            // Actually, we check if `beforeText` is IN the shortcuts list?
            // `beforeText` includes the char just pressed? No, onKeyDown happens BEFORE char insertion?
            // wait. onKeyDown: key is ' ', text is still "H1".
            // So beforeText is "H1".
            // We need to check if "H1" is in BLOCK_SHORTCUTS. No, the shortcut is '#'.
            // If user typed '#', then space.
            // beforeText is "#". key is ' '.

            const type = BLOCK_SHORTCUTS[beforeText];

            if (type && (event.key === ' ' || event.key === 'Enter')) {
                // If we match a shortcut
                event.preventDefault();

                const [currentNode, currentPath] = block as any;

                // If it's a heading or quote shortcut and we are in an empty list item, convert to paragraph first
                // This prevents nesting headings inside list items which might look weird or be unsupported
                if ((type.startsWith('heading') || type === 'quote') && currentNode.type === 'list-item' && Editor.isEmpty(editor, currentNode)) {
                    Transforms.setNodes(editor, { type: 'paragraph' } as any, { at: currentPath });
                }

                // Delete the shortcut text
                Transforms.select(editor, range);
                Transforms.delete(editor);

                // For list types, we need to wrap the node in a list item and the list parent
                if (type === 'bulleted-list' || type === 'numbered-list') {
                    Transforms.setNodes(editor, { type: 'list-item' } as any, { match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n) });
                    const list = { type, children: [] } as any;
                    Transforms.wrapNodes(editor, list);
                } else {
                    // For other blocks (headings, quotes), just set the type
                    Transforms.setNodes(
                        editor,
                        { type } as any,
                        { match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n) }
                    );
                }
            }
        }
    }
}
