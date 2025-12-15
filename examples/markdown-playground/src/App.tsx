import {
    SrcrootEditor, HistoryPlugin, FormatPlugin, ListPlugin, LinkPlugin,
    ExportImportPlugin, ColorPlugin, HighlightPlugin, SpacingPlugin, TablePlugin,
    LayoutPlugin, InsertMenuPlugin, MediaPlugin, AlignPlugin,
    FontPlugin, HeadingPlugin, MarkdownShortcutPlugin, MarkdownPastePlugin, CodePlugin
} from '@srcroot/editor';
import '@srcroot/editor/dist/index.css';
import { Descendant } from 'slate';

const plugins = [
    HistoryPlugin,
    MarkdownShortcutPlugin,
    ExportImportPlugin,
    InsertMenuPlugin,
    HeadingPlugin,
    FontPlugin,
    FormatPlugin,
    ColorPlugin,
    HighlightPlugin,
    AlignPlugin,
    SpacingPlugin,
    ListPlugin,
    MediaPlugin,
    LinkPlugin,
    TablePlugin,
    LayoutPlugin,
    MarkdownPastePlugin,
    CodePlugin,
];

function App() {
    const initialContent: Descendant[] = [
        {
            type: 'heading-one',
            children: [{ text: 'Markdown Editor Playground' }]
        },
        {
            type: 'paragraph',
            children: [{ text: 'Type markdown shortcuts to format text:' }]
        },
        {
            type: 'bulleted-list',
            children: [
                { type: 'list-item', children: [{ text: '# Heading 1' }] },
                { type: 'list-item', children: [{ text: '* Bullet List' }] },
                { type: 'list-item', children: [{ text: '1. Numbered List' }] },
                { type: 'list-item', children: [{ text: '> Blockquote' }] },
            ]
        }
    ] as any;

    return (
        <div className="min-h-screen bg-slate-50 p-8 font-sans flex flex-col items-center">
            <header className="mb-8 text-center">
                <h1 className="text-4xl font-extrabold text-slate-900 mb-2">Markdown Editor</h1>
                <p className="text-slate-600">Type markdown shortcuts directly in the editor</p>
            </header>

            <div className="w-full max-w-4xl bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden min-h-[600px] flex flex-col">
                <SrcrootEditor
                    plugins={plugins}
                    value={initialContent}
                    placeholder="Start typing markdown..."
                    className="flex-1 p-8"
                />
            </div>
        </div>
    );
}

export default App;
