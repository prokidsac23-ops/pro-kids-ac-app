import React, { useRef } from 'react';
import { ArrowLeftIcon, PencilIcon } from './Icons';
import { Category } from './Categories';
import EditableText from './EditableText';

const fileToBase64 = (file: File): Promise<string> => 
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
    });

interface CategoryDetailsProps {
    category: Category;
    onBack: () => void;
    isAdminMode: boolean;
    onUpdateCategory: (updatedCategory: Category) => void;
}

const CategoryDetails: React.FC<CategoryDetailsProps> = ({ category, onBack, isAdminMode, onUpdateCategory }) => {
    const photoInputRef = useRef<HTMLInputElement>(null);

    const handlePhotoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            try {
                const base64Photo = await fileToBase64(event.target.files[0]);
                onUpdateCategory({ ...category, image: base64Photo });
            } catch (error) {
                console.error("Error converting file to base64", error);
            }
        }
    };

    const triggerPhotoSelect = () => photoInputRef.current?.click();
    
    const handleTextUpdate = (field: keyof Pick<Category, 'name' | 'description'>) => (newValue: string) => {
        onUpdateCategory({ ...category, [field]: newValue });
    };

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
                    initialText={category.name}
                    onSave={handleTextUpdate('name')}
                />
                <div className="w-10"></div> {/* Spacer to balance the back button */}
            </header>

            <section className="mb-8">
                <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden group">
                    <img
                        src={category.image}
                        alt={category.name}
                        className="w-full h-full object-cover"
                    />
                    {isAdminMode && (
                        <button 
                            onClick={triggerPhotoSelect}
                            className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            aria-label="Change category image"
                        >
                            <PencilIcon className="h-10 w-10 text-white" />
                        </button>
                    )}
                </div>
                <input type="file" accept="image/*" ref={photoInputRef} onChange={handlePhotoChange} className="hidden" />
            </section>
            
            <section className="bg-[#2C2C4E] rounded-xl p-5">
                <h3 className="text-lg font-semibold mb-2 text-orange-400">About this Category</h3>
                <EditableText
                    as="p"
                    className="text-white/80 leading-relaxed"
                    isAdminMode={isAdminMode}
                    initialText={category.description}
                    onSave={handleTextUpdate('description')}
                    multiline
                />
            </section>
        </div>
    );
};

export default CategoryDetails;
