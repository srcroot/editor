import React, { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { LuChevronDown, LuCheck } from 'react-icons/lu';
import classNames from 'classnames';
import { ToolbarButton } from './Button';

export interface SelectOption {
    label: string;
    value: string | number;
    icon?: any;
    [key: string]: any;
}

interface ToolbarSelectProps {
    value: string | number;
    options: SelectOption[];
    onSelect: (value: any) => void;
    placeholder?: string;
    icon?: any;
    showArrow?: boolean;
    className?: string;
    renderLabel?: (option: SelectOption | undefined) => React.ReactNode;
}

export const ToolbarSelect: React.FC<ToolbarSelectProps> = ({
    value,
    options,
    onSelect,
    placeholder = 'Select',
    icon: Icon,
    showArrow = true,
    className,
    renderLabel,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
    const containerRef = useRef<HTMLDivElement>(null);

    const selectedOption = options.find(opt => opt.value === value);
    const DisplayIcon = Icon || selectedOption?.icon;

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
                left: rect.left,
                width: rect.width
            });
        }
    }, [isOpen]);

    const handleToggle = (e: React.MouseEvent) => {
        e.preventDefault();
        setIsOpen(!isOpen);
    };

    return (
        <div className={classNames("relative inline-flex items-center", className)} ref={containerRef}>
            {/* Main Indicator Button */}
            <ToolbarButton
                active={isOpen}
                onMouseDown={handleToggle}
                title={selectedOption?.label || placeholder}
                className={classNames(
                    "rounded-r-none border-r-0 px-2 flex justify-center items-center gap-2",
                    !showArrow && "rounded-r-md border-r",
                )}
            >
                {DisplayIcon && <DisplayIcon size={18} />}
                <span className="text-sm font-medium whitespace-nowrap">
                    {renderLabel ? renderLabel(selectedOption) : (selectedOption?.label || placeholder)}
                </span>
                {showArrow && (
                    <LuChevronDown
                        size={12}
                        className={classNames(
                            "text-slate-500 transition-colors",
                            isOpen && "text-indigo-600"
                        )}
                    />
                )}
            </ToolbarButton>

            {/* Dropdown Content - Rendered via Portal */}
            {isOpen && ReactDOM.createPortal(
                <div
                    className="bg-white border border-slate-200 shadow-xl rounded-lg p-2 w-56 max-h-64 overflow-y-auto"
                    style={{
                        position: 'fixed',
                        top: `${dropdownPosition.top}px`,
                        left: `${dropdownPosition.left}px`,
                        minWidth: `${dropdownPosition.width}px`,
                        zIndex: 9999
                    }}
                >
                    {options.map((opt) => {
                        const isSelected = value === opt.value;
                        const OptIcon = opt.icon;
                        return (
                            <button
                                key={opt.value}
                                type="button"
                                className={classNames(
                                    "w-full h-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex justify-center items-center gap-3 transition-colors cursor-pointer",
                                    isSelected ? "text-indigo-600 bg-indigo-50/50" : "text-slate-700"
                                )}
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    onSelect(opt.value);
                                    setIsOpen(false);
                                }}
                            >
                                {OptIcon && <OptIcon size={16} className={classNames(isSelected ? "text-indigo-600" : "text-slate-400")} />}
                                <span className="flex-1 truncate">{opt.label}</span>
                                {isSelected && <LuCheck size={14} className="text-indigo-600" />}
                            </button>
                        );
                    })}
                </div>,
                document.body
            )}
        </div>
    );
};
