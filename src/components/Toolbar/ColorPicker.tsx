import React from 'react';
import { LuCheck, LuPlus } from 'react-icons/lu';
import classNames from 'classnames';

interface ColorPickerProps {
    color?: string;
    onChange: (color: string) => void;
    onClose: () => void;
    position?: { top: number; left: number };
}

const DEFAULT_COLORS = [
    '#000000', '#374151', '#4b5563', '#6b7280', '#9ca3af', '#d1d5db', '#e5e7eb', '#f3f4f6', '#ffffff',
    '#990000', '#ff0000', '#ff9900', '#ffff00', '#00ff00', '#00ffff', '#4a86e8', '#0000ff', '#9900ff', '#ff00ff',
    '#e6b8af', '#f4cccc', '#fce5cd', '#fff2cc', '#d9ead3', '#d0e0e3', '#c9daf8', '#cfe2f3', '#d9d2e9', '#ead1dc',
    '#dd7e6b', '#ea9999', '#f9cb9c', '#ffe599', '#b6d7a8', '#a2c4c9', '#a4c2f4', '#9fc5e8', '#b4a7d6', '#d5a6bd',
    '#cc4125', '#e06666', '#f6b26b', '#ffd966', '#93c47d', '#76a5af', '#6d9eeb', '#6fa8dc', '#8e7cc3', '#c27ba0',
    '#a61c00', '#cc0000', '#e69138', '#f1c232', '#6aa84f', '#45818e', '#3c78d8', '#3d85c6', '#674ea7', '#a64d79',
    '#5b0f00', '#660000', '#783f04', '#7f6000', '#274e13', '#0c343d', '#1c4587', '#073763', '#20124d', '#4c1130'
];

export const ColorPicker: React.FC<ColorPickerProps> = ({ color, onChange, onClose, position }) => {
    const baseClasses = "bg-white border border-slate-200 shadow-xl rounded-lg p-3 w-64 animate-in fade-in zoom-in-95 duration-100";
    const positioningClasses = position ? "" : "absolute top-full mt-1 left-0 z-50";

    return (
        <div
            className={classNames(baseClasses, positioningClasses)}
            style={position ? {
                position: 'fixed',
                top: `${position.top}px`,
                left: `${position.left}px`,
                zIndex: 9999
            } : undefined}
        >
            <div className="mb-3">
                <div className="text-xs font-semibold text-slate-500 mb-2">Custom Colors</div>
                <div className="flex gap-2">
                    {/* Placeholder for custom colors or history */}
                    <div className="w-6 h-6 rounded-full bg-amber-800 border border-slate-200" />
                    <div className="w-6 h-6 rounded-full bg-slate-600 border border-slate-200" />
                    <label className="w-6 h-6 rounded-full border border-slate-300 flex items-center justify-center cursor-pointer hover:bg-slate-50">
                        <LuPlus size={12} className="text-slate-500" />
                        <input
                            type="color"
                            className="hidden"
                            onChange={(e) => {
                                onChange(e.target.value);
                                onClose();
                            }}
                        />
                    </label>
                </div>
            </div>

            <div>
                <div className="text-xs font-semibold text-slate-500 mb-2">Default Colors</div>
                <div className="grid grid-cols-9 gap-1">
                    {DEFAULT_COLORS.map((c) => (
                        <button
                            key={c}
                            type="button"
                            className={classNames(
                                "w-5 h-5 rounded-full border border-slate-200 hover:scale-110 transition-transform relative",
                                color === c && "ring-2 ring-indigo-500 ring-offset-1"
                            )}
                            style={{ backgroundColor: c }}
                            onMouseDown={(e) => {
                                e.preventDefault(); // Prevent focus loss
                                onChange(c);
                                onClose();
                            }}
                        >
                            {color === c && (
                                <span className="absolute inset-0 flex items-center justify-center">
                                    <LuCheck size={10} className={classNames(
                                        "drop-shadow-sm",
                                        ['#ffffff', '#f3f4f6', '#fff2cc'].includes(c) ? "text-black" : "text-white"
                                    )} />
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};
