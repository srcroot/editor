import { Editor } from 'slate';
import { RenderElementProps, RenderLeafProps } from 'slate-react';
import { SrcrootPlugin } from '../types';

export const composePlugins = (editor: Editor, plugins: SrcrootPlugin[] = []) => {
    return plugins.reduce((e, plugin) => {
        return plugin.withPlugin ? plugin.withPlugin(e) : e;
    }, editor);
};

export const createRenderElement = (plugins: SrcrootPlugin[]) => (props: RenderElementProps) => {
    for (const plugin of plugins) {
        if (plugin.renderElement) {
            const element = plugin.renderElement(props);
            if (element) return element;
        }
    }
    // Default fallthrough to let Slate handle it or return a default
    // We strictly return undefined here so the Editor component can provide the fallback
    return undefined;
};

export const createRenderLeaf = (plugins: SrcrootPlugin[]) => (props: RenderLeafProps) => {
    // We need to compose the leaf rendering.
    // Instead of returning early, we let each plugin modify the 'children'
    // This is a common pattern: each plugin wraps the previous children.

    let children = props.children;

    // We also need to be careful about attributes. Usually usage of 'attributes' is for the final leaf.
    // But some marks might need specific attributes.
    // However, in Slate, marks heavily rely on style props.

    // Let's iterate and build up the component tree.
    // NOTE: This simple approach assumes plugins return a valid Element wrapping children.
    // A better approach for marks is often just to apply styles.

    for (const plugin of plugins) {
        if (plugin.renderLeaf) {
            // We pass the *current* children to the plugin
            const result = plugin.renderLeaf({ ...props, children });
            if (result) {
                children = result;
            }
        }
    }

    return children;
};
