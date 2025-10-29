import React, { useRef, useState } from 'react';
import EditableText from './EditableText';
import { PencilIcon } from './Icons';

interface NavigationCardProps {
    icon: React.ReactNode;
    label: string;
    onClick: () => void;
    isAdminMode: boolean;
    onLabelChange: (newLabel: string) => void;
    backgroundImage: string;
    onBackgroundImageChange: (newImageUrl: string) => void;
}

const fileToBase64 = (file: File): Promise<string> => 
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
    });

const NavigationCard: React.FC<NavigationCardProps> = ({ icon, label, onClick, isAdminMode, onLabelChange, backgroundImage, onBackgroundImageChange }) => {
    const imageInputRef = useRef<HTMLInputElement>(null);
    const [isPressed, setIsPressed] = useState(false);

    const triggerImageSelect = (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent the main onClick from firing
        imageInputRef.current?.click();
    };

    const handleImageChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            try {
                const base64Image = await fileToBase64(event.target.files[0]);
                onBackgroundImageChange(base64Image);
            } catch (error) {
                console.error("Error converting file to base64", error);
            }
        }
    };
    
    const handleInteractionStart = () => {
        if (!isAdminMode) {
            setIsPressed(true);
        }
    };

    const handleInteractionEnd = () => {
        if (!isAdminMode) {
            setIsPressed(false);
        }
    };
    
    const handleCardClick = () => {
        if (!isAdminMode) {
            onClick();
        }
    };

    return (
        <div
            onClick={handleCardClick}
            onMouseDown={handleInteractionStart}
            onMouseUp={handleInteractionEnd}
            onMouseLeave={handleInteractionEnd}
            onTouchStart={handleInteractionStart}
            onTouchEnd={handleInteractionEnd}
            className={`bg-[#2C2C4E] rounded-2xl p-4 flex flex-col items-center justify-center aspect-[6/5] cursor-pointer transition-transform duration-150 relative overflow-hidden group ${isPressed ? 'scale-95' : 'hover:scale-105'}`}
        >
            <input type="file" accept="image/*" ref={imageInputRef} onChange={handleImageChange} className="hidden" />
            <img 
                src={backgroundImage} 
                alt="" 
                className="absolute inset-0 w-full h-full object-cover filter blur-sm opacity-20 scale-110" 
                aria-hidden="true"
            />
            <div className="absolute inset-0 bg-black/40"></div>
            <div className="relative z-10 flex flex-col items-center justify-center text-center">
                {icon}
                <EditableText
                    as="span"
                    className="mt-2 text-lg font-medium"
                    inputClassName="w-full text-center"
                    isAdminMode={isAdminMode}
                    initialText={label}
                    onSave={onLabelChange}
                />
            </div>
            {isAdminMode && (
                <button
                    onClick={triggerImageSelect}
                    className="absolute top-2 right-2 bg-black/60 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Change background image"
                >
                    <PencilIcon className="h-4 w-4 text-white" />
                </button>
            )}
        </div>
    );
};

export default NavigationCard;