// Component exports
export * from './components/Editor';

// Type exports
export type { SrcrootPlugin, SrcrootEditorProps } from './types';
export type {
    CustomEditor,
    CustomText,
    CustomElement,
    FormattedText,
    ParagraphElement,
    BulletedListElement,
    NumberedListElement,
    ListItemElement,
    LinkElement,
    ImageElement,
    QuoteElement,
    CodeElement,
} from './types/slate.d';

// Utility exports
export * from './utils/plugins';
export * from './utils/serializer';

// Plugin exports
export * from './plugins/CorePlugin';
export * from './plugins/HistoryPlugin';
export * from './plugins/FormatPlugin';
export * from './plugins/HeadingPlugin';
export * from './plugins/ListPlugin';
export * from './plugins/LinkPlugin';

export * from './plugins/ExportImportPlugin';
export * from './plugins/ColorPlugin';
export * from './plugins/HighlightPlugin';
export * from './plugins/SpacingPlugin';
export * from './plugins/TablePlugin';
export * from './plugins/LayoutPlugin';
export * from './plugins/InsertMenuPlugin';
export * from './plugins/MediaPlugin';
export * from './plugins/AlignPlugin';
export * from './plugins/FontPlugin';
export * from './plugins/MarkdownShortcutPlugin';
export * from './plugins/MarkdownPastePlugin';
export * from './plugins/CodePlugin';

// Preset exports
export * from './presets';

// Hook exports
export * from './hooks/useEditor';
