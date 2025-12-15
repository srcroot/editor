declare module 'slate-hyperscript' {
    export const jsx: any;
}

declare module 'escape-html' {
    const escapeHtml: (text: string) => string;
    export = escapeHtml;
}

declare module 'mammoth';
