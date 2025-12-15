
import { useForm, Controller } from 'react-hook-form';
import {
    SrcrootEditor, HistoryPlugin, FormatPlugin, ListPlugin, LinkPlugin,
    ExportImportPlugin, ColorPlugin, HighlightPlugin, SpacingPlugin, TablePlugin,
    LayoutPlugin, InsertMenuPlugin, MediaPlugin, AlignPlugin,
    FontPlugin, HeadingPlugin
} from '@srcroot/editor';
import '@srcroot/editor/dist/index.css';
import { Descendant } from 'slate';

interface EditorFormData {
    title: string;
    content: Descendant[];
}

// Order matters for rendering priority, but mostly for toolbar grouping
const plugins = [
    HistoryPlugin,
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
];

function App() {

    // React Hook Form integration
    const { control, handleSubmit } = useForm<EditorFormData>({
        defaultValues: {
            title: '',
            content: [{ type: 'paragraph', children: [{ text: 'Try all the new features! Tables, Colors, Layouts...' }] }] as any,
        }
    });

    const onSubmit = (data: EditorFormData) => {
        console.log('Form Submitted:', data);
        alert(`Form submitted!\nTitle: ${data.title} \nContent: ${JSON.stringify(data.content, null, 2)} `);
    };



    return (
        <div className="min-h-screen bg-slate-50 p-8 font-sans">
            <div className="max-w-6xl mx-auto">
                <div className="mb-8 text-center">
                    <h1 className="text-4xl font-extrabold text-slate-900 mb-2 tracking-tight">Srcroot Editor Playground</h1>
                    <p className="text-slate-600">Testing Environment for Advanced Rich Text Features</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    {/* Title Input */}
                    <div className="bg-white rounded-xl border border-slate-200 p-4">
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                            Document Title
                        </label>
                        <Controller
                            name="title"
                            control={control}
                            render={({ field }) => (
                                <input
                                    {...field}
                                    type="text"
                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    placeholder="Enter document title..."
                                />
                            )}
                        />
                    </div>

                    {/* Editor with React Hook Form */}
                    <div>
                        <Controller
                            name="content"
                            control={control}
                            render={({ field }) => (
                                <SrcrootEditor
                                    plugins={plugins}
                                    value={field.value}
                                    onChange={field.onChange}
                                    placeholder="Type something amazing..."
                                    className="h-full"
                                />
                            )}
                        />

                    </div>

                    {/* Submit Button */}
                    <div className="flex gap-4">
                        <button
                            type="submit"
                            className="flex-1 bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-md hover:shadow-lg transform active:scale-[0.98]"
                        >
                            Save Document
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default App;
