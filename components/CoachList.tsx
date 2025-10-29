import React, { useState, useRef } from 'react';
import { ArrowLeftIcon, SearchIcon, PlusIcon, TrashIcon, PencilIcon } from './Icons';
import { Coach } from '../data/coaches';
import EditableText from './EditableText';

interface CoachListProps {
    onBack: () => void;
    isAdminMode: boolean;
    title: string;
    onTitleChange: (newTitle: string) => void;
    coaches: Coach[];
    onAddCoach: () => void;
    onUpdateCoach: (coach: Coach) => void;
    onDeleteCoach: (id: number) => void;
    onPhotoChange: (coachId: number, newPhotoUrl: string) => void;
}

const fileToBase64 = (file: File): Promise<string> => 
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
    });

const CoachList: React.FC<CoachListProps> = ({
    onBack,
    isAdminMode,
    title,
    onTitleChange,
    coaches,
    onAddCoach,
    onUpdateCoach,
    onDeleteCoach,
    onPhotoChange
}) => {
    const [searchQuery, setSearchQuery] = useState('');
    const photoInputRef = useRef<HTMLInputElement>(null);
    const [selectedCoachId, setSelectedCoachId] = useState<number | null>(null);

    const filteredCoaches = coaches.filter(coach =>
        coach.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const triggerPhotoSelect = (coachId: number) => {
        setSelectedCoachId(coachId);
        photoInputRef.current?.click();
    };

    const handlePhotoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0] && selectedCoachId !== null) {
            try {
                const base64Photo = await fileToBase64(event.target.files[0]);
                onPhotoChange(selectedCoachId, base64Photo);
            } catch (error) {
                console.error("Error converting file to base64", error);
            } finally {
                setSelectedCoachId(null);
                event.target.value = ''; // Reset input
            }
        }
    };
    
    const handleTextUpdate = (coach: Coach, field: 'name' | 'role') => (newValue: string) => {
        onUpdateCoach({ ...coach, [field]: newValue });
    };

    return (
        <div className="animate-fade-in">
            <header className="flex items-center mb-6 relative">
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
                <div className="w-10"></div> {/* Spacer */}
                {isAdminMode && (
                     <button 
                        onClick={onAddCoach}
                        className="absolute right-0 p-2 bg-orange-500 rounded-full hover:bg-orange-600 transition-colors"
                        aria-label="Add new coach"
                    >
                        <PlusIcon className="h-6 w-6 text-white" />
                    </button>
                )}
            </header>
            
            <input type="file" accept="image/*" ref={photoInputRef} onChange={handlePhotoChange} className="hidden" />

            <div className="relative mb-6">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <SearchIcon className="h-5 w-5 text-white/50" />
                </span>
                <input
                    type="text"
                    placeholder="Search coaches..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#2C2C4E] border border-transparent rounded-lg py-2 pl-10 pr-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
            </div>

            <main className="space-y-4">
                {filteredCoaches.length > 0 ? filteredCoaches.map(coach => (
                    <div key={coach.id} className="bg-[#2C2C4E] rounded-xl p-4 flex items-center relative group">
                        <div className="relative group">
                            <img
                                src={coach.photo}
                                alt={coach.name}
                                className="w-16 h-16 rounded-full object-cover border-2 border-orange-500"
                            />
                             {isAdminMode && (
                                <button 
                                    onClick={() => triggerPhotoSelect(coach.id)}
                                    className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                    aria-label="Change coach photo"
                                >
                                    <PencilIcon className="h-6 w-6 text-white" />
                                </button>
                            )}
                        </div>
                        <div className="ml-4 flex-grow">
                             <EditableText 
                                as="p"
                                className="text-lg font-bold"
                                isAdminMode={isAdminMode}
                                initialText={coach.name}
                                onSave={handleTextUpdate(coach, 'name')}
                            />
                            <EditableText 
                                as="p"
                                className="text-sm text-white/70"
                                isAdminMode={isAdminMode}
                                initialText={coach.role}
                                onSave={handleTextUpdate(coach, 'role')}
                            />
                        </div>
                         {isAdminMode && (
                            <button 
                                onClick={() => onDeleteCoach(coach.id)}
                                className="absolute top-2 right-2 p-1.5 bg-red-500/80 rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-opacity"
                                aria-label="Delete coach"
                            >
                                <TrashIcon className="h-4 w-4 text-white" />
                            </button>
                        )}
                    </div>
                )) : (
                     <div className="text-center py-10">
                        <p className="text-white/70">No coaches found.</p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default CoachList;