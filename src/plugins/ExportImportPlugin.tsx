import React, { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { useSlate, ReactEditor } from 'slate-react';
import { LuDownload, LuUpload, LuFileJson, LuFileText, LuImage, LuFileType } from 'react-icons/lu';
import { SrcrootPlugin } from '../types';
import { ToolbarButton } from '../components/Toolbar/Button';
import { serializeHTML, serializeMarkdown, exportDocx, importDocx } from '../utils/serializer';
import { Transforms } from 'slate';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import classNames from 'classnames';

const ToolbarComponent = () => {
    const editor = useSlate();
    const [isExportOpen, setIsExportOpen] = useState(false);
    const [isImportOpen, setIsImportOpen] = useState(false);
    const [exportDropdownPosition, setExportDropdownPosition] = useState({ top: 0, left: 0 });
    const exportRef = useRef<HTMLDivElement>(null);
    const importRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (exportRef.current && !exportRef.current.contains(event.target as Node)) {
                setIsExportOpen(false);
            }
            if (importRef.current && !importRef.current.contains(event.target as Node)) {
                setIsImportOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (isExportOpen && exportRef.current) {
            const rect = exportRef.current.getBoundingClientRect();
            setExportDropdownPosition({
                top: rect.bottom + 4,
                left: rect.left
            });
        }
    }, [isExportOpen]);

    const handleExportHTML = (e: React.MouseEvent) => {
        const html = editor.children.map(n => serializeHTML(n)).join('');
        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'document.html';
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleExportMarkdown = (e: React.MouseEvent) => {
        const markdown = editor.children.map(n => serializeMarkdown(n)).join('\n');
        const blob = new Blob([markdown], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'document.md';
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleExportDocx = async (e: React.MouseEvent) => {
        const blob = await exportDocx(editor.children);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'document.docx';
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleExportImage = async () => {
        try {
            const editorEl = ReactEditor.toDOMNode(editor, editor);
            if (!editorEl) return;
            const canvas = await html2canvas(editorEl as HTMLElement, {
                scale: 2, // high res
                useCORS: true,
                backgroundColor: '#ffffff'
            });
            const url = canvas.toDataURL('image/png');
            const a = document.createElement('a');
            a.href = url;
            a.download = 'document.png';
            a.click();
        } catch (error) {
            console.error('Image export failed:', error);
            alert('Failed to export image. Check console for details.');
        }
    };

    const handleExportPDF = async () => {
        try {
            const editorEl = ReactEditor.toDOMNode(editor, editor);
            if (!editorEl) return;

            // Basic PDF export using html2canvas + jspdf
            // captures "what you see"
            const canvas = await html2canvas(editorEl as HTMLElement, {
                scale: 2,
                useCORS: true,
                backgroundColor: '#ffffff'
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const imgWidth = canvas.width;
            const imgHeight = canvas.height;
            const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);

            // Adjust width to fit page, maintaining aspect ratio
            const imgX = (pdfWidth - imgWidth * ratio) / 2;
            const imgY = 10; // margin

            // For long content this simplistic approach scales it down. 
            // A better approach would be multi-page, but that's complex.
            // For now, we fit to width.
            const componentWidth = pdfWidth;
            const componentHeight = (imgHeight * componentWidth) / imgWidth;

            pdf.addImage(imgData, 'PNG', 0, imgY, componentWidth, componentHeight);
            pdf.save('document.pdf');
        } catch (error) {
            console.error('PDF export failed:', error);
            alert('Failed to export PDF.');
        }
    };

    const handleImportFile = (e: React.MouseEvent) => {
        e.preventDefault();
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.docx,.html,.md';
        input.onchange = async (event: any) => {
            const file = event.target.files?.[0];
            if (!file) return;

            if (file.name.endsWith('.docx')) {
                const buffer = await file.arrayBuffer();
                const nodes = await importDocx(buffer);
                Transforms.delete(editor, { at: { path: [0], offset: 0 }, distance: editor.children.length });
                Transforms.insertNodes(editor, nodes, { at: [0] });
            }
            // Add HTML/Markdown import logic here if implemented in serializer
        };
        input.click();
    };

    return (
        <>
            <div className="relative inline-block" ref={exportRef}>
                <ToolbarButton
                    active={isExportOpen}
                    onMouseDown={(e) => { e.preventDefault(); setIsExportOpen(!isExportOpen); }}
                    title="Export As..."
                >
                    <LuDownload size={18} />
                </ToolbarButton>
                {isExportOpen && ReactDOM.createPortal(
                    <div
                        className="bg-white border border-slate-200 shadow-xl rounded-lg py-1 w-48"
                        style={{
                            position: 'fixed',
                            top: `${exportDropdownPosition.top}px`,
                            left: `${exportDropdownPosition.left}px`,
                            zIndex: 9999
                        }}
                    >
                        <div className="text-xs font-semibold text-slate-500 px-3 py-2 border-b border-slate-100 mb-1">Export As</div>
                        <button className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2" onMouseDown={(e) => { e.preventDefault(); handleExportHTML(e); setIsExportOpen(false); }}>
                            <LuFileText size={16} /> HTML
                        </button>
                        <button className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2" onMouseDown={(e) => { e.preventDefault(); handleExportMarkdown(e); setIsExportOpen(false); }}>
                            <LuFileJson size={16} /> Markdown
                        </button>
                        <button className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2" onMouseDown={(e) => { e.preventDefault(); handleExportDocx(e); setIsExportOpen(false); }}>
                            <LuFileType size={16} /> Word (DOCX)
                        </button>
                        <button className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2" onMouseDown={(e) => { e.preventDefault(); handleExportPDF(); setIsExportOpen(false); }}>
                            <LuFileText size={16} /> PDF
                        </button>
                        <button className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2" onMouseDown={(e) => { e.preventDefault(); handleExportImage(); setIsExportOpen(false); }}>
                            <LuImage size={16} /> Image (PNG)
                        </button>
                    </div>,
                    document.body
                )}
            </div>

            <div className="relative inline-block" ref={importRef}>
                <ToolbarButton
                    onMouseDown={(e) => { e.preventDefault(); handleImportFile(e); }}
                    title="Import File"
                >
                    <LuUpload size={18} />
                </ToolbarButton>
            </div>
        </>
    );
};

export const ExportImportPlugin: SrcrootPlugin = {
    name: 'export-import',
    group: 'tools',
    ToolbarComponent,
};
