import React, { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { Editor, Transforms } from 'slate';
import { useSlate } from 'slate-react';
import { LuBaseline } from 'react-icons/lu';
import { SrcrootPlugin } from '../types';
import { ToolbarButton } from '../components/Toolbar/Button';
import { ColorPicker } from '../components/Toolbar/ColorPicker';

const ToolbarComponent = () => {
    const editor = useSlate();
    const [isOpen, setIsOpen] = useState(false);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
    const containerRef = useRef<HTMLDivElement>(null);

    // Get current color
    const marks: any = Editor.marks(editor);
    const currentColor = marks?.color;

    const handleColorChange = (color: string) => {
        Editor.addMark(editor, 'color', color);
    };

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (isOpen && containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            setDropdownPosition({
                top: rect.bottom + 4,
                left: rect.left
            });
        }
    }, [isOpen]);

    return (
        <div className="relative inline-block" ref={containerRef}>
            <ToolbarButton
                active={!!currentColor || isOpen}
                onMouseDown={(e) => {
                    e.preventDefault();
                    setIsOpen(!isOpen);
                }}
                title="Text Color"
            >
                <LuBaseline size={18} style={{ color: currentColor || 'currentColor' }} />
            </ToolbarButton>

            {isOpen && ReactDOM.createPortal(
                <ColorPicker
                    color={currentColor}
                    onChange={handleColorChange}
                    onClose={() => setIsOpen(false)}
                    position={dropdownPosition}
                />,
                document.body
            )}
        </div>
    );
};

export const ColorPlugin: SrcrootPlugin = {
    name: 'color',
    group: 'color',
    renderLeaf: (props) => {
        const { children, leaf } = props;
        if (leaf.color) {
            // Return only modified children, not the attribute-bearing span
            return <span style={{ color: leaf.color }}>{children}</span>;
        }
        return <>{children}</>;
    },
    ToolbarComponent,
};
