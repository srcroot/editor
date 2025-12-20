import { defineConfig } from 'tsup';

export default defineConfig({
    entry: ['src/index.ts'],
    format: ['cjs', 'esm'],
    dts: true,
    splitting: false,
    sourcemap: true,
    clean: true,
    treeshake: true,
    external: [
        'react', 'react-dom',
        'slate', 'slate-react', 'slate-history',
        'slate-hyperscript',
        'react-dnd', 'react-dnd-html5-backend',
        'react-icons',
        'mammoth', 'docx', 'marked', 'escape-html',
        'classnames', 'is-hotkey'
    ],
});
