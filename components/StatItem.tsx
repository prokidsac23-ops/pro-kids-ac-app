import React from 'react';
import EditableText from './EditableText';

interface StatItemProps {
    count: string;
    label: string;
    isAdminMode: boolean;
    onCountChange: (newCount: string) => void;
    onLabelChange: (newLabel: string) => void;
    onClick?: () => void;
}

const StatItem: React.FC<StatItemProps> = ({ count, label, isAdminMode, onCountChange, onLabelChange, onClick }) => {
    const isClickable = onClick && !isAdminMode;

    const content = (
        <>
            <EditableText 
                as="p"
                className="text-2xl font-bold"
                isAdminMode={isAdminMode}
                initialText={count}
                onSave={onCountChange}
            />
             <EditableText 
                as="p"
                className="text-base text-white/70"
                isAdminMode={isAdminMode}
                initialText={label}
                onSave={onLabelChange}
            />
        </>
    );

    if (isClickable) {
        return (
            <button
                onClick={onClick}
                className="text-center w-full rounded-lg p-2 transition-colors hover:bg-white/10 focus:outline-none focus:bg-white/10"
            >
                {content}
            </button>
        );
    }

    return (
        <div className="text-center p-2">
            {content}
        </div>
    );
};

export default StatItem;