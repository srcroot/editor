import React, { useState, useRef } from 'react';
import { useSlate, useFocused, useSelected } from 'slate-react';
import { LuImage as ImageIcon, LuLink as LinkIcon, LuFilm, LuFileUp } from 'react-icons/lu';
import { SrcrootPlugin } from '../types';
import { Transforms } from 'slate';
import { ImageElement as ImageElementType, VideoElement as VideoElementType, ParagraphElement } from '../types/slate.d';
import classNames from 'classnames';
import { MediaUrlModal } from '../components/MediaUrlModal';
import { ToolbarSelect } from '../components/Toolbar/Select';

const insertMedia = (editor: any, url: string, type: 'image' | 'video') => {
    const element: ImageElementType | VideoElementType = { type, url, children: [{ text: '' }] };
    Transforms.insertNodes(editor, element);
    const paragraph: ParagraphElement = { type: 'paragraph', children: [{ text: '' }] };
    Transforms.insertNodes(editor, paragraph);
};

const ToolbarComponent = () => {
    const editor = useSlate();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'image' | 'video'>('image');

    // Refs for file inputs
    const imageInputRef = useRef<HTMLInputElement>(null);
    const videoInputRef = useRef<HTMLInputElement>(null);

    const handleAction = (action: string, type: 'image' | 'video') => {
        if (action === 'upload') {
            if (type === 'image') imageInputRef.current?.click();
            else videoInputRef.current?.click();
        } else if (action === 'url') {
            setModalMode(type);
            setIsModalOpen(true);
        }
    };

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
        const file = event.target.files?.[0];
        if (file) {
            const url = URL.createObjectURL(file);
            insertMedia(editor, url, type);
        }
        event.target.value = '';
    };

    const imageOptions = [
        { label: 'Upload Image', value: 'upload', icon: LuFileUp },
        { label: 'Image URL', value: 'url', icon: LinkIcon }
    ];

    const videoOptions = [
        { label: 'Upload Video', value: 'upload', icon: LuFileUp },
        { label: 'Video URL', value: 'url', icon: LinkIcon }
    ];

    return (
        <>
            <ToolbarSelect
                value=""
                options={imageOptions}
                onSelect={(val) => handleAction(val, 'image')}
                icon={ImageIcon}
                placeholder="Image"
                showArrow={true}
                className="mr-1"
            />

            <ToolbarSelect
                value=""
                options={videoOptions}
                onSelect={(val) => handleAction(val, 'video')}
                icon={LuFilm}
                placeholder="Video"
                showArrow={true}
            />

            {/* Hidden Inputs */}
            <input
                type="file"
                ref={imageInputRef}
                className="hidden"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, 'image')}
            />
            <input
                type="file"
                ref={videoInputRef}
                className="hidden"
                accept="video/*"
                onChange={(e) => handleFileUpload(e, 'video')}
            />

            <MediaUrlModal
                isOpen={isModalOpen}
                mode={modalMode}
                onClose={() => setIsModalOpen(false)}
                onSave={(url) => {
                    insertMedia(editor, url, modalMode);
                    setIsModalOpen(false);
                }}
            />
        </>
    );
};

const MediaElement = ({ attributes, children, element }: any) => {
    const selected = useSelected();
    const focused = useFocused();
    const isVideo = element.type === 'video';

    return (
        <div {...attributes} className="my-6 select-none leading-none">
            <div contentEditable={false} className="relative inline-block group max-w-full">
                {isVideo ? (
                    <video
                        src={element.url}
                        controls
                        className={classNames(
                            "max-w-full h-auto rounded-lg shadow-sm border-2 border-transparent transition-all bg-black",
                            selected && focused ? "border-indigo-500 ring-4 ring-indigo-500/20" : ""
                        )}
                    />
                ) : (
                    <img
                        src={element.url}
                        alt=""
                        className={classNames(
                            "max-w-full h-auto rounded-lg shadow-sm border-2 border-transparent transition-all",
                            selected && focused ? "border-indigo-500 ring-4 ring-indigo-500/20" : ""
                        )}
                    />
                )}
                {selected && focused && (
                    <div className="absolute inset-0 rounded-lg ring-1 ring-inset ring-black/10 pointer-events-none" />
                )}
            </div>
            {children}
        </div>
    );
};

export const MediaPlugin: SrcrootPlugin = {
    name: 'media',
    group: 'insert',
    renderElement: (props) => {
        const { element } = props;
        if (element.type === 'image' || element.type === 'video') {
            return <MediaElement {...props} />;
        }
        return undefined;
    },
    ToolbarComponent,
    withPlugin: (editor) => {
        const { isVoid } = editor;
        editor.isVoid = (element: any) => {
            return element.type === 'image' || element.type === 'video' ? true : isVoid(element);
        };
        return editor;
    }
};
