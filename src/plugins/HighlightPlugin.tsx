import React, { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { Editor } from 'slate';
import { useSlate } from 'slate-react';
import { LuHighlighter } from 'react-icons/lu';
import { SrcrootPlugin } from '../types';
import { ToolbarButton } from '../components/Toolbar/Button';
import { ColorPicker } from '../components/Toolbar/ColorPicker';

const ToolbarComponent = () => {
    const editor = useSlate();
    const [isOpen, setIsOpen] = useState(false);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
    const containerRef = useRef<HTMLDivElement>(null);

    // Get current highlight
    const marks: any = Editor.marks(editor);
    const currentHighlight = marks?.backgroundColor;

    const handleColorChange = (color: string) => {
        Editor.addMark(editor, 'backgroundColor', color);
    };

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
                active={!!currentHighlight || isOpen}
                onMouseDown={(e) => {
                    e.preventDefault();
                    setIsOpen(!isOpen);
                }}
                title="Text Highlight"
            >
                <LuHighlighter size={18} style={{
                    color: currentHighlight ? 'white' : 'currentColor',
                    backgroundColor: currentHighlight || 'transparent',
                    borderRadius: '2px'
                }} />
            </ToolbarButton>

            {isOpen && ReactDOM.createPortal(
                <ColorPicker
                    color={currentHighlight}
                    onChange={handleColorChange}
                    onClose={() => setIsOpen(false)}
                    position={dropdownPosition}
                />,
                document.body
            )}
        </div>
    );
};

export const HighlightPlugin: SrcrootPlugin = {
    name: 'highlight',
    group: 'color',
    renderLeaf: (props) => {
        const { children, leaf } = props;
        if (leaf.backgroundColor) {
            return <span style={{ backgroundColor: leaf.backgroundColor }}>{children}</span>;
        }
        return <>{children}</>;
    },
    ToolbarComponent,
};
