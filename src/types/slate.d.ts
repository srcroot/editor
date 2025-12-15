import { BaseEditor, Descendant } from 'slate';
import { ReactEditor } from 'slate-react';
import { HistoryEditor } from 'slate-history';

export type CustomEditor = BaseEditor & ReactEditor & HistoryEditor;

export type FormattedText = {
    text: string;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    strikethrough?: boolean;
    code?: boolean;
    color?: string;
    backgroundColor?: string;
    fontFamily?: string;
    fontSize?: number;
};

export type CustomText = FormattedText;

export type ParagraphElement = { type: 'paragraph'; align?: string; lineHeight?: number; indent?: number; children: Descendant[] };
export type HeadingOneElement = { type: 'heading-one'; align?: string; children: Descendant[] };
export type HeadingTwoElement = { type: 'heading-two'; align?: string; children: Descendant[] };
export type HeadingThreeElement = { type: 'heading-three'; align?: string; children: Descendant[] };
export type HeadingFourElement = { type: 'heading-four'; align?: string; children: Descendant[] };
export type HeadingFiveElement = { type: 'heading-five'; align?: string; children: Descendant[] };
export type HeadingSixElement = { type: 'heading-six'; align?: string; children: Descendant[] };
export type BulletedListElement = { type: 'bulleted-list'; children: Descendant[] };
export type NumberedListElement = { type: 'numbered-list'; children: Descendant[] };
export type ListItemElement = { type: 'list-item'; children: Descendant[] };
export type LinkElement = { type: 'link'; url: string; children: Descendant[] };
export type ImageElement = { type: 'image'; url: string; children: Descendant[] };
export type VideoElement = { type: 'video'; url: string; children: Descendant[] };
export type QuoteElement = { type: 'quote'; children: Descendant[] };
export type CodeElement = { type: 'code'; children: Descendant[] };
export type PreElement = { type: 'pre'; children: Descendant[] };

// New Features
export type CheckListItemElement = { type: 'check-list-item'; checked: boolean; children: Descendant[] };
export type ToggleListElement = { type: 'toggle-list'; children: Descendant[] }; // Wrapper
export type ToggleHeadElement = { type: 'toggle-head'; children: Descendant[] }; // Summary
export type ToggleBodyElement = { type: 'toggle-body'; children: Descendant[] }; // Details

export type TableElement = { type: 'table'; children: TableRowElement[] };
export type TableRowElement = { type: 'table-row'; children: TableCellElement[] };
export type TableCellElement = { type: 'table-cell'; children: Descendant[] };

export type DividerElement = { type: 'divider'; children: [{ text: '' }] };

export type ColumnGroupElement = { type: 'column-group'; layout?: number[]; children: ColumnElement[] };
export type ColumnElement = { type: 'column'; children: Descendant[] };

export type CustomElement =
    | ParagraphElement
    | HeadingOneElement
    | HeadingTwoElement
    | HeadingThreeElement
    | HeadingFourElement
    | HeadingFiveElement
    | HeadingSixElement
    | BulletedListElement
    | NumberedListElement
    | ListItemElement
    | LinkElement
    | ImageElement
    | VideoElement
    | QuoteElement
    | CodeElement
    | PreElement
    | CheckListItemElement
    | ToggleListElement
    | ToggleHeadElement
    | ToggleBodyElement
    | TableElement
    | TableRowElement
    | TableCellElement
    | DividerElement
    | ColumnGroupElement
    | ColumnElement;

declare module 'slate' {
    interface CustomTypes {
        Editor: CustomEditor;
        Element: CustomElement;
        Text: CustomText;
    }
}
