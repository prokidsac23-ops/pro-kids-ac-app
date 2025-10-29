import React, { useState } from 'react';
import { ArrowLeftIcon, PlusIcon, TrashIcon } from './Icons';
import EditableText from './EditableText';

export interface Category {
    id: number;
    name: string;
    description: string;
    image: string;
}

interface CategoriesProps {
    onBack: () => void;
    isAdminMode: boolean;
    title: string;
    onTitleChange: (newTitle: string) => void;
    categories: Category[];
    onAddCategory: () => void;
    onUpdateCategory: (category: Category) => void;
    onDeleteCategory: (id: number) => void;
    onSelectCategory: (id: number) => void;
}

const Categories: React.FC<CategoriesProps> = ({ 
    onBack, 
    isAdminMode, 
    title, 
    onTitleChange,
    categories,
    onAddCategory,
    onUpdateCategory,
    onDeleteCategory,
    onSelectCategory
}) => {
    const [pressedCategory, setPressedCategory] = useState<number | null>(null);
    
    const handleTextUpdate = (category: Category, field: 'name' | 'description') => (newValue: string) => {
        onUpdateCategory({ ...category, [field]: newValue });
    };

    const handleInteractionStart = (id: number) => {
        if (!isAdminMode) setPressedCategory(id);
    };

    const handleInteractionEnd = () => {
        if (!isAdminMode) setPressedCategory(null);
    };

    const handleCardClick = (id: number) => {
        if (!isAdminMode) {
            onSelectCategory(id);
        }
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
                <div className="w-10"></div> {/* Spacer to balance the back button */}
                {isAdminMode && (
                     <button 
                        onClick={onAddCategory}
                        className="absolute right-0 p-2 bg-orange-500 rounded-full hover:bg-orange-600 transition-colors"
                        aria-label="Add new category"
                    >
                        <PlusIcon className="h-6 w-6 text-white" />
                    </button>
                )}
            </header>
            <main className="space-y-4">
                {categories.length > 0 ? categories.map(category => (
                    <div 
                        key={category.id} 
                        className={`bg-[#2C2C4E] rounded-xl p-4 relative group transition-transform duration-150 ${!isAdminMode ? 'cursor-pointer' : ''} ${pressedCategory === category.id ? 'scale-95' : ''}`}
                        onClick={() => handleCardClick(category.id)}
                        onMouseDown={() => handleInteractionStart(category.id)}
                        onMouseUp={handleInteractionEnd}
                        onMouseLeave={handleInteractionEnd}
                        onTouchStart={() => handleInteractionStart(category.id)}
                        onTouchEnd={handleInteractionEnd}
                    >
                        <EditableText 
                            as="h3"
                            className="text-lg font-bold mb-1"
                            isAdminMode={isAdminMode}
                            initialText={category.name}
                            onSave={handleTextUpdate(category, 'name')}
                        />
                        <EditableText 
                            as="p"
                            className="text-white/70"
                            isAdminMode={isAdminMode}
                            initialText={category.description}
                            onSave={handleTextUpdate(category, 'description')}
                        />
                        {isAdminMode && (
                            <button 
                                onClick={(e) => { e.stopPropagation(); onDeleteCategory(category.id); }}
                                className="absolute top-2 right-2 p-1.5 bg-red-500/80 rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-opacity"
                                aria-label="Delete category"
                            >
                                <TrashIcon className="h-4 w-4 text-white" />
                            </button>
                        )}
                    </div>
                )) : (
                     <div className="text-center py-10">
                        <p className="text-white/70">No categories found. {isAdminMode ? "Add one to get started." : ""}</p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Categories;