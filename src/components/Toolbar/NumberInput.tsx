import React, { useEffect, useRef, useState } from 'react';
import { LuMinus, LuPlus } from 'react-icons/lu';
import classNames from 'classnames';

interface NumberInputProps {
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    className?: string;
    id?: string;
    name?: string;
}

export const NumberInput: React.FC<NumberInputProps> = ({
    value,
    onChange,
    min = 1,
    max = 100,
    step = 1,
    className,
    id,
    name,
}) => {
    // Local state for editing to allow typing
    const [inputValue, setInputValue] = useState(value.toString());

    useEffect(() => {
        setInputValue(value.toString());
    }, [value]);

    const handleIncrement = (e: React.MouseEvent) => {
        e.preventDefault();
        const newValue = Math.min(value + step, max);
        onChange(newValue);
    };

    const handleDecrement = (e: React.MouseEvent) => {
        e.preventDefault();
        const newValue = Math.max(value - step, min);
        onChange(newValue);
    };

    const handleBlur = () => {
        let newValue = parseFloat(inputValue);
        if (isNaN(newValue)) {
            newValue = value;
        } else {
            newValue = Math.max(Math.min(newValue, max), min);
        }
        onChange(newValue);
        setInputValue(newValue.toString());
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleBlur();
        }
    };

    return (
        <div className={classNames(
            "group flex items-center justify-center border border-slate-200 rounded-md bg-white hover:border-slate-300 transition-all focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100",
            className
        )}>
            <button
                type="button"
                onMouseDown={handleDecrement}
                className="h-6 w-6 flex items-center justify-center rounded hover:bg-slate-100 text-slate-400 hover:text-indigo-600 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                disabled={value <= min}
            >
                <LuMinus size={12} />
            </button>

            <input
                type="text"
                id={id}
                name={name}
                value={inputValue}
                onMouseDown={(e) => e.stopPropagation()}
                onChange={(e) => setInputValue(e.target.value)}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
                className="flex-1 w-6 text-center bg-transparent border-none outline-none text-sm font-medium text-slate-700 h-full p-0 cursor-text select-text"
            />

            <button
                type="button"
                onMouseDown={handleIncrement}
                className="h-6 w-6 flex items-center justify-center rounded hover:bg-slate-100 text-slate-400 hover:text-indigo-600 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                disabled={value >= max}
            >
                <LuPlus size={12} />
            </button>
        </div>
    );
};
