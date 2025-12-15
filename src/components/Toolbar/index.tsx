import React from 'react';
import { SrcrootPlugin } from '../../types';
import classNames from 'classnames';

interface ToolbarProps {
    plugins?: SrcrootPlugin[];
    className?: string;
}

export const Toolbar: React.FC<ToolbarProps> = ({ plugins = [], className }) => {
    // Filter plugins that have a ToolbarComponent
    const toolbarPlugins = plugins.filter(p => !!p.ToolbarComponent);

    return (
        <div className={classNames('srcroot-toolbar', className)}>
            {toolbarPlugins.map((plugin, index) => {
                const Component = plugin.ToolbarComponent!;
                const prevPlugin = index > 0 ? toolbarPlugins[index - 1] : null;

                // Show divider if group changes
                const showDivider = prevPlugin && prevPlugin.group !== plugin.group;

                return (
                    <React.Fragment key={plugin.name || index}>
                        {showDivider && <div className="srcroot-toolbar__divider" />}
                        <div className="srcroot-toolbar__group">
                            <Component />
                        </div>
                    </React.Fragment>
                );
            })}
        </div>
    );
};
