import React, { useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import classNames from 'classnames';
import { LuLink2, LuX, LuType } from 'react-icons/lu';

interface LinkModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (url: string, text?: string) => void;
    initialUrl?: string;
    initialText?: string;
}

export const LinkModal: React.FC<LinkModalProps> = ({
    isOpen,
    onClose,
    onSave,
    initialUrl = '',
    initialText = '',
}) => {
    const [url, setUrl] = useState(initialUrl);
    const [text, setText] = useState(initialText);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            setUrl(initialUrl);
            setText(initialText);
            setTimeout(() => {
                inputRef.current?.focus();
            }, 50);
        }
    }, [isOpen, initialUrl, initialText]);

    if (!isOpen) return null;

    const handleSave = () => {
        if (!url.trim()) return;
        onSave(url, text);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleSave();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            onClose();
        }
    };

    return ReactDOM.createPortal(
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/20 backdrop-blur-[2px] animate-in fade-in duration-200">
            <div
                className="bg-white rounded-lg shadow-2xl w-[28rem] overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200 font-sans"
                onMouseDown={(e) => e.stopPropagation()}
            >
                <div>
                    <div className="flex items-center px-4 py-3 group focus-within:bg-slate-50 transition-colors">
                        <LuLink2 size={18} className="text-slate-400 mr-3 flex-shrink-0" />
                        <input
                            ref={inputRef}
                            type="text"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Paste link"
                            className="flex-1 bg-transparent border-none outline-none text-sm text-slate-700 placeholder:text-slate-400 h-6"
                        />
                    </div>
                    {/* Text Input Row */}
                    <div className="flex items-center px-4 py-3 group focus-within:bg-slate-50 transition-colors">
                        <LuType size={18} className="text-slate-400 mr-3 flex-shrink-0" />
                        <input
                            type="text"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Text to display"
                            className="flex-1 bg-transparent border-none outline-none text-sm text-slate-700 placeholder:text-slate-400 h-6"
                        />
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="px-4 py-3 flex justify-end gap-2 border-t border-slate-100">
                    <button
                        onClick={onClose}
                        className="px-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-full cursor-pointer transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-2 text-sm font-medium text-indigo-600 hover:bg-slate-100 rounded-full cursor-pointer transition-colors"
                    >
                        Apply
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};
