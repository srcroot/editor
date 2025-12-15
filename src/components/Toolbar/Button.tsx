import React from 'react';
import classNames from 'classnames';

interface ToolbarButtonProps {
    active?: boolean;
    onMouseDown: (event: React.MouseEvent) => void;
    children: React.ReactNode;
    title?: string;
    className?: string;
}

export const ToolbarButton: React.FC<ToolbarButtonProps> = ({
    active,
    onMouseDown,
    children,
    title,
    className,
}) => {
    return (
        <button
            type="button"
            onMouseDown={(e) => {
                e.preventDefault();
                onMouseDown(e);
            }}
            className={classNames(
                'srcroot-btn',
                active && 'srcroot-btn--active',
                className
            )}
            title={title}
        >
            {children}
        </button>
    );
};
