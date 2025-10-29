import React from 'react';
import { ArrowLeftIcon } from './Icons';
import EditableText from './EditableText';

interface AboutAcademyProps {
    onBack: () => void;
    isAdminMode: boolean;
    title: string;
    onTitleChange: (newTitle: string) => void;
    content: string;
    onContentChange: (newContent: string) => void;
}

const AboutAcademy: React.FC<AboutAcademyProps> = ({
    onBack,
    isAdminMode,
    title,
    onTitleChange,
    content,
    onContentChange,
}) => {
    return (
        <div className="animate-fade-in">
            <header className="flex items-center mb-6">
                <button onClick={onBack} className="p-2 rounded-full hover:bg-white/10 transition-colors">
                    <ArrowLeftIcon className="h-6 w-6" />
                </button>
                <EditableText
                    as="h1"
                    className="text-xl font-bold mx-auto"
                    isAdminMode={isAdminMode}
                    initialText={title}
                    onSave={onTitleChange}
                />
                <div className="w-10"></div> {/* Spacer to balance the back button */}
            </header>
            <main className="bg-[#2C2C4E] rounded-xl p-5">
                <EditableText
                    as="p"
                    className="text-white/80 leading-relaxed"
                    isAdminMode={isAdminMode}
                    initialText={content}
                    onSave={onContentChange}
                    multiline
                />
            </main>
        </div>
    );
};

export default AboutAcademy;
