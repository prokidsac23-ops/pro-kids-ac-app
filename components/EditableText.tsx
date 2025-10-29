import React, { useState, useEffect, useRef } from 'react';

interface EditableTextProps {
    isAdminMode: boolean;
    initialText: string;
    onSave: (newText: string) => void;
    className?: string;
    as?: 'p' | 'h1' | 'h2' | 'h3' | 'span' | 'div';
    inputClassName?: string;
    multiline?: boolean;
}

const EditableText: React.FC<EditableTextProps> = ({
    isAdminMode,
    initialText,
    onSave,
    className = '',
    as: Component = 'span',
    inputClassName = '',
    multiline = false,
}) => {
    const [isEditing, setIsEditing] = useState(false);
    const [text, setText] = useState(initialText);
    const inputRef = useRef<HTMLInputElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (!isEditing) {
            setText(initialText);
        }
    }, [initialText, isEditing]);
    
    useEffect(() => {
        if (isEditing) {
            if (multiline) {
                textareaRef.current?.focus();
                textareaRef.current?.select();
            } else {
                inputRef.current?.focus();
                inputRef.current?.select();
            }
        }
    }, [isEditing, multiline]);


    const handleSave = () => {
        setIsEditing(false);
        if (text.trim() !== initialText) {
            onSave(text.trim());
        } else {
             setText(initialText); // Reset if no change or only whitespace change
        }
    };

    const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSave();
        } else if (e.key === 'Escape') {
            setIsEditing(false);
            setText(initialText);
        }
    };

    const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Escape') {
            setIsEditing(false);
            setText(initialText);
        }
    };

    if (isAdminMode && isEditing) {
        if (multiline) {
            return (
                 <textarea
                    ref={textareaRef}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onBlur={handleSave}
                    onKeyDown={handleTextareaKeyDown}
                    className={`bg-transparent border border-orange-500 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-orange-500 w-full ${inputClassName} ${className.replace('whitespace-pre-wrap', '')}`}
                    rows={10}
                    onClick={(e) => e.stopPropagation()}
                />
            );
        }
        return (
            <input
                ref={inputRef}
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onBlur={handleSave}
                onKeyDown={handleInputKeyDown}
                className={`bg-transparent border border-orange-500 rounded px-1 -m-1 focus:outline-none focus:ring-1 focus:ring-orange-500 ${inputClassName} ${className}`}
                onClick={(e) => e.stopPropagation()}
            />
        );
    }
    
    return (
        <Component
            onClick={(e) => {
                if(isAdminMode) {
                    e.stopPropagation();
                    setIsEditing(true);
                }
            }}
            className={`${className} ${isAdminMode ? 'cursor-pointer hover:bg-white/10 rounded px-1 -m-1 transition-colors' : ''} ${multiline ? 'whitespace-pre-wrap' : ''}`}
        >
            {initialText}
        </Component>
    );
};

export default EditableText;