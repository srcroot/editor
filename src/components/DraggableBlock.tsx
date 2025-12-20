import React, { useRef } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import { Editor, Transforms, Element as SlateElement, Path } from 'slate';
import { ReactEditor, useSlateStatic, useReadOnly, useSelected, useFocused } from 'slate-react';
import { LuGripVertical } from 'react-icons/lu';
import classNames from 'classnames';

interface DraggableBlockProps {
    element: SlateElement;
    children: React.ReactNode;
}

const DRAG_TYPE = 'BLOCK';

export const DraggableBlock: React.FC<DraggableBlockProps> = ({ element, children }) => {
    const editor = useSlateStatic();
    const readOnly = useReadOnly();
    const isSelected = useSelected();
    const isFocused = useFocused();
    const ref = useRef<HTMLDivElement>(null);
    const [dropPosition, setDropPosition] = React.useState<'top' | 'bottom' | null>(null);

    const [{ isDragging }, drag, preview] = useDrag({
        type: DRAG_TYPE,
        item: () => {
            try {
                const path = ReactEditor.findPath(editor, element);
                return { path, element };
            } catch (e) {
                // If path can't be found (e.g. unmounted), return null
                return { path: [], element };
            }
        },
        collect: (monitor) => ({
            isDragging: monitor.isDragging(),
        }),
        canDrag: !readOnly,
    });

    const showHandle = !readOnly && (isDragging || isSelected && isFocused);

    const [{ isOver }, drop] = useDrop({
        accept: DRAG_TYPE,
        collect: (monitor) => ({
            isOver: monitor.isOver(),
        }),
        hover: (item: { path: number[]; element: SlateElement }, monitor) => {
            if (!ref.current) return;

            const clientOffset = monitor.getClientOffset();
            if (!clientOffset) return;

            const hoverBoundingRect = ref.current.getBoundingClientRect();
            const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
            const hoverClientY = clientOffset.y - hoverBoundingRect.top;

            if (hoverClientY < hoverMiddleY) {
                setDropPosition('top');
            } else {
                setDropPosition('bottom');
            }
        },
        drop: (item: { path: number[]; element: SlateElement }) => {
            if (readOnly) return;

            setDropPosition(null);

            const dragPath = item.path;
            try {
                const dropPath = ReactEditor.findPath(editor, element);

                // Don't do anything if dropping on itself
                if (Path.isPath(dragPath) && Path.isPath(dropPath)) {
                    if (Path.equals(dragPath, dropPath)) return;

                    // Calculate actual drop path based on position
                    // If dropping 'bottom', we insert after.
                    // If dropping 'top', we insert at current index (shifting current down).
                    // However, moveNodes automatically handles shifting if we assume index based move.

                    let targetPath = dropPath;
                    if (dropPosition === 'bottom') {
                        targetPath = Path.next(dropPath);
                    }

                    // Move node
                    Transforms.moveNodes(editor, {
                        at: dragPath,
                        to: targetPath,
                    });
                }
            } catch (e) {
                console.warn('Error during block drop:', e);
            }
        },
    });

    // Initialize drag and drop refs
    // We want the whole block to be the drop target
    drop(ref);

    // Only the handle should start the drag, but the preview should be the whole block
    // Actually, usually we drag by handle.
    // Let's create a specific handle ref.

    // However, react-dnd useDrag returns a drag source ref (the handle) and a preview ref (the image).

    // We want to attach 'drag' to the handle, and 'preview' to the whole block (or default)

    // combine ref with drop
    // We attach drop to the main container 'ref'

    // Handle specific styling for drag handle

    return (
        <div
            ref={ref} // Drop target
            className={classNames('srcroot-block-wrapper relative group', {
                'opacity-50': isDragging,
            })}
        >
            {isOver && dropPosition === 'top' && (
                <div contentEditable={false} className="srcroot-drop-indicator absolute top-0 left-0 right-0 h-0.5 bg-indigo-500 z-20" />
            )}
            {isOver && dropPosition === 'bottom' && (
                <div contentEditable={false} className="srcroot-drop-indicator absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 z-20" />
            )}
            <div
                contentEditable={false} // Redundant but safe
                ref={drag} // Drag source
                className={classNames('srcroot-drag-handle', {
                    'cursor-grab': !readOnly,
                    'hidden': readOnly,
                    // We can control opacity via class or inline style.
                    // If we want it visible when selected/focused, we need to override the default opacity: 0
                    'opacity-100': showHandle,
                })}
                style={{
                    position: 'absolute',
                    left: '-24px',
                    top: '0',
                    height: '100%', // Match height of block
                    width: '24px',  // Wider area to bridge gap
                    display: 'flex',
                    alignItems: 'flex-start', // Top align
                    // paddingTop: '4px', // Align with first line (approx line-height center)
                    justifyContent: 'center',
                    zIndex: 10,
                    opacity: showHandle ? 1 : undefined, // Force visibility if selected
                    userSelect: 'none',
                    cursor: 'grab',
                }}
            >
                <div
                    className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                // Wrapper collects events (so hover works) but is inside contentEditable=false
                >
                    <LuGripVertical size={16} className="text-gray-400" style={{ pointerEvents: 'none' }} />
                </div>
            </div>
            {/* Connect preview if needed, or just let default ghost image work */}
            <div
                ref={preview}
                className="w-full"
            >
                {children}
            </div>
        </div>
    );
};
