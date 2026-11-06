import { Text, Element as SlateElement, Descendant } from 'slate';
import escapeHtml from 'escape-html';
import { jsx } from 'slate-hyperscript';

// Serializer
export const serializeHTML = (node: Descendant | Descendant[]): string => {
    if (Array.isArray(node)) {
        return node.map(n => serializeHTML(n)).join('');
    }

    if (Text.isText(node)) {
        let string = escapeHtml(node.text);
        if (node.bold) string = `<strong>${string}</strong>`;
        if (node.italic) string = `<em>${string}</em>`;
        if (node.underline) string = `<u>${string}</u>`;
        if (node.code) string = `<code>${string}</code>`;
        if (node.strikethrough) string = `<s>${string}</s>`;
        return string;
    }

    const children = node.children.map(n => serializeHTML(n)).join('');

    switch (node.type) {
        case 'quote':
            return `<blockquote><p>${children}</p></blockquote>`;
        case 'paragraph':
            return `<p>${children}</p>`;
        case 'link':
            return `<a href="${escapeHtml(node.url as string)}">${children}</a>`;
        case 'heading-one':
            return `<h1>${children}</h1>`;
        case 'heading-two':
            return `<h2>${children}</h2>`;
        case 'heading-three':
            return `<h3>${children}</h3>`;
        case 'bulleted-list':
            return `<ul>${children}</ul>`;
        case 'numbered-list':
            return `<ol>${children}</ol>`;
        case 'list-item':
            return `<li>${children}</li>`;
        case 'image':
            return `<img src="${escapeHtml(node.url as string)}" />`;
        case 'pre':
            return `<pre>${children}</pre>`;
        case 'code':
            return `<code>${children}</code>`;
        default:
            return children;
    }
};

// Deserializer
const ELEMENT_TAGS: Record<string, any> = {
    A: (el: HTMLElement) => ({ type: 'link', url: el.getAttribute('href') }),
    BLOCKQUOTE: () => ({ type: 'quote' }),
    H1: () => ({ type: 'heading-one' }),
    H2: () => ({ type: 'heading-two' }),
    H3: () => ({ type: 'heading-three' }),
    H4: () => ({ type: 'heading-four' }),
    H5: () => ({ type: 'heading-five' }),
    H6: () => ({ type: 'heading-six' }),
    IMG: (el: HTMLElement) => ({ type: 'image', url: el.getAttribute('src') }),
    LI: () => ({ type: 'list-item' }),
    OL: () => ({ type: 'numbered-list' }),
    P: () => ({ type: 'paragraph' }),
    PRE: () => ({ type: 'pre' }),
    UL: () => ({ type: 'bulleted-list' }),
    TABLE: () => ({ type: 'table' }),
    // THEAD and TBODY are mapped to fragments (children only) by not being in ELEMENT_TAGS
    TR: () => ({ type: 'table-row' }),
    TD: () => ({ type: 'table-cell' }),
    TH: () => ({ type: 'table-cell' }), // Header cells as normal cells or distinct?
};

const TEXT_TAGS: Record<string, any> = {
    CODE: () => ({ code: true }),
    DEL: () => ({ strikethrough: true }),
    EM: () => ({ italic: true }),
    I: () => ({ italic: true }),
    S: () => ({ strikethrough: true }),
    STRONG: () => ({ bold: true }),
    B: () => ({ bold: true }),
    U: () => ({ underline: true }),
};

export const deserializeHTML = (html: string) => {
    const parsed = new DOMParser().parseFromString(html, 'text/html');
    const fragment = deserialize(parsed.body);

    // Ensure array
    const nodes = Array.isArray(fragment) ? fragment : [fragment];

    // Clean up: remove nulls.
    // We should be careful about filtering empty text nodes.
    // Slate prefers blocks. If we have orphaned text nodes at root, they should be wrapped in paragraphs or filtered if just whitespace.
    // marked produces: <h1>Header</h1> \n <p>Para</p>
    // The \n between blocks becomes a text node.

    const children = nodes.filter(node => node !== null);

    // Wrap orphaned text nodes in paragraphs if they are not just whitespace
    // Or just return children and let Slate normalization handle it?
    // Better to filter pure whitespace at root level.

    return children.filter(node => {
        if (Text.isText(node)) {
            // Filter out root-level whitespace text nodes (often created by pretty-printed HTML)
            if (node.text.trim().length === 0) return false;
        }
        return true;
    });
};

const deserialize = (el: HTMLElement | ChildNode, inCodeBlock: boolean = false): any => {
    if (el.nodeType === 3) {
        return el.textContent;
    } else if (el.nodeType !== 1) {
        return null;
    } else if (el.nodeName === 'BR') {
        return '\n';
    }

    const { nodeName } = el;
    let parent = el as HTMLElement;

    // Detect if we are inside a PRE block to avoid inconsistent inline code styling
    // If we are deserializing a CODE tag inside a PRE tag (which became type: 'pre'), 
    // we should NOT return { code: true } for the text.
    // Actually, `deserialize` is recursive.
    // If we are at `PRE`, we process children.
    // If a child is `CODE`, it currently maps to `{ code: true }` marks on text.
    // We want to avoid that.

    // We can pass context? No, simplistic.
    // We can check `parent` nodeName? `parent` is `el`. We need parent of `el`.
    // The recursive call doesn't pass parent.

    // Hack: If `nodeName` is PRE, we treat children differently.
    // `pre` maps to `code` block.
    // Its children are usually `code` element + text.

    if (nodeName === 'PRE') {
        // Attempt to extract language from inner code tag: <pre><code class="language-js">
        let language = 'Plain Text';
        const codeEl = Array.from(el.childNodes).find(n => n.nodeName === 'CODE') as HTMLElement;

        // If we have a CODE tag wrapper, extract language and use its text content directly
        let textContent: string;
        if (codeEl) {
            // Extract language from class attribute
            if (codeEl.className) {
                const match = codeEl.className.match(/language-(\w+)/);
                if (match) {
                    language = match[1];
                }
            }
            // Get text content directly - no recursive deserialization needed
            textContent = codeEl.textContent || '';
        } else {
            // No CODE wrapper, get text content from PRE directly
            textContent = (el as HTMLElement).textContent || '';
        }

        // Create simple text children without any marks
        const children = [{ text: textContent }];

        const attrs = { type: 'pre', language };
        return jsx('element', attrs, children);
    }

    let children = Array.from(parent.childNodes)
        .map(node => deserialize(node, inCodeBlock))
        .flat();

    if (children.length === 0) {
        children = [{ text: '' }];
    }

    if (el.nodeName === 'BODY' || el.nodeName === 'THEAD' || el.nodeName === 'TBODY') {
        return jsx('fragment', {}, children);
    }

    if (ELEMENT_TAGS[nodeName]) {
        const attrs = ELEMENT_TAGS[nodeName](el);
        const element = jsx('element', attrs, children);

        // Container blocks that should not have whitespace text children
        const CONTAINER_TYPES = ['bulleted-list', 'numbered-list', 'quote', 'table', 'table-row', 'table-body', 'table-header'];

        if (CONTAINER_TYPES.includes(attrs.type)) {
            element.children = element.children.filter((child: any) => {
                if (typeof child === 'string') {
                    return child.trim().length > 0;
                }
                if (Text.isText(child)) {
                    return child.text.trim().length > 0;
                }
                return true;
            });
        }

        // Special handling for list items to prevent mixed content
        if (attrs.type === 'list-item') {
            const hasBlockChildren = element.children.some((child: any) => !Text.isText(child) && typeof child !== 'string');
            if (hasBlockChildren) {
                // Wrap text nodes in paragraphs
                const newChildren: any[] = [];
                let currentTextNodes: any[] = [];

                element.children.forEach((child: any) => {
                    if (Text.isText(child) || typeof child === 'string') {
                        if (typeof child === 'string' && child.trim() === '') {
                            // Skip whitespace strings between blocks
                            return;
                        }
                        currentTextNodes.push(child);
                    } else {
                        // Flush text nodes
                        if (currentTextNodes.length > 0) {
                            newChildren.push({ type: 'paragraph', children: currentTextNodes });
                            currentTextNodes = [];
                        }
                        newChildren.push(child);
                    }
                });

                // Flush remaining
                if (currentTextNodes.length > 0) {
                    newChildren.push({ type: 'paragraph', children: currentTextNodes });
                }

                element.children = newChildren;
            }
        }

        return element;
    }

    // Skip CODE tag if we're already in a code block (inside PRE)
    if (TEXT_TAGS[nodeName] && !(nodeName === 'CODE' && inCodeBlock)) {
        const attrs = TEXT_TAGS[nodeName](el);
        return children.map(child => {
            return Text.isText(child) || typeof child === 'string' ? jsx('text', attrs, child) : child;
        });
    }

    return children;
};
