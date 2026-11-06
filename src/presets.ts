/**
 * Pre-built plugin presets for common use-cases.
 * 
 * @example
 * import { SrcrootEditor, fullPlugins } from '@srcroot/editor';
 * 
 * <SrcrootEditor plugins={fullPlugins} />
 */

import { SrcrootPlugin } from './types';
import { HistoryPlugin } from './plugins/HistoryPlugin';
import { FormatPlugin } from './plugins/FormatPlugin';
import { HeadingPlugin } from './plugins/HeadingPlugin';
import { ListPlugin } from './plugins/ListPlugin';
import { LinkPlugin } from './plugins/LinkPlugin';
import { AlignPlugin } from './plugins/AlignPlugin';
import { ColorPlugin } from './plugins/ColorPlugin';
import { HighlightPlugin } from './plugins/HighlightPlugin';
import { FontPlugin } from './plugins/FontPlugin';
import { SpacingPlugin } from './plugins/SpacingPlugin';
import { CodePlugin } from './plugins/CodePlugin';
import { TablePlugin } from './plugins/TablePlugin';
import { LayoutPlugin } from './plugins/LayoutPlugin';
import { MediaPlugin } from './plugins/MediaPlugin';
import { InsertMenuPlugin } from './plugins/InsertMenuPlugin';
import { ExportImportPlugin } from './plugins/ExportImportPlugin';
import { MarkdownShortcutPlugin } from './plugins/MarkdownShortcutPlugin';
import { MarkdownPastePlugin } from './plugins/MarkdownPastePlugin';

/**
 * Minimal writing setup — undo/redo, basic formatting, headings, lists, links.
 */
export const corePlugins: SrcrootPlugin[] = [
    HistoryPlugin,
    FormatPlugin,
    HeadingPlugin,
    ListPlugin,
    LinkPlugin,
];

/**
 * Blog-focused preset — core + media, code blocks, and markdown support.
 */
export const blogPlugins: SrcrootPlugin[] = [
    HistoryPlugin,
    FormatPlugin,
    HeadingPlugin,
    ListPlugin,
    LinkPlugin,
    MediaPlugin,
    CodePlugin,
    MarkdownShortcutPlugin,
    MarkdownPastePlugin,
];

/**
 * Full feature set — every plugin included.
 */
export const fullPlugins: SrcrootPlugin[] = [
    HistoryPlugin,
    FormatPlugin,
    HeadingPlugin,
    ListPlugin,
    LinkPlugin,
    AlignPlugin,
    ColorPlugin,
    HighlightPlugin,
    FontPlugin,
    SpacingPlugin,
    CodePlugin,
    TablePlugin,
    LayoutPlugin,
    MediaPlugin,
    InsertMenuPlugin,
    ExportImportPlugin,
    MarkdownShortcutPlugin,
    MarkdownPastePlugin,
];

/**
 * Create a custom plugin preset by combining individual plugins.
 * 
 * @example
 * const myPreset = createPluginPreset([
 *   HistoryPlugin,
 *   FormatPlugin,
 *   HeadingPlugin,
 * ]);
 */
export const createPluginPreset = (plugins: SrcrootPlugin[]): SrcrootPlugin[] => [...plugins];
