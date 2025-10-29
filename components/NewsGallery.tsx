import React, { useRef, useState } from 'react';
import { ArrowLeftIcon, PlusIcon, TrashIcon, PencilIcon, DownloadIcon, ChevronLeftIcon, ChevronRightIcon, ArrowDownIcon, ArrowUpIcon } from './Icons';
import EditableText from './EditableText';

export interface NewsItem {
    id: number;
    image: string;
    title: string;
    date: string;
}

interface NewsGalleryProps {
    onBack: () => void;
    isAdminMode: boolean;
    title: string;
    onTitleChange: (newTitle: string) => void;
    items: NewsItem[];
    onAddItem: (imageUrl: string) => void;
    onUpdateItem: (item: NewsItem) => void;
    onDeleteItem: (id: number) => void;
    sortNewestLabel: string;
    sortOldestLabel: string;
}

const fileToBase64 = (file: File): Promise<string> => 
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
    });

const NewsGallery: React.FC<NewsGalleryProps> = ({
    onBack,
    isAdminMode,
    title,
    onTitleChange,
    items,
    onAddItem,
    onUpdateItem,
    onDeleteItem,
    sortNewestLabel,
    sortOldestLabel,
}) => {
    const addItemInputRef = useRef<HTMLInputElement>(null);
    const updateItemInputRef = useRef<HTMLInputElement>(null);
    const cropCanvasRef = useRef<HTMLCanvasElement>(null);
    const cropImageRef = useRef<HTMLImageElement>(null);

    const [itemToUpdateId, setItemToUpdateId] = useState<number | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [imageToCrop, setImageToCrop] = useState<string | null>(null);
    const [cropOverlayStyle, setCropOverlayStyle] = useState<React.CSSProperties>({});
    const [selectedItem, setSelectedItem] = useState<NewsItem | null>(null);
    const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

    // State for swipe gestures
    const [touchStartX, setTouchStartX] = useState<number | null>(null);
    const [touchCurrentX, setTouchCurrentX] = useState<number | null>(null);

    const sortedItems = [...items].sort((a, b) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });

    const toggleSortOrder = () => {
        setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc');
    };

    const handleAddItemClick = () => {
        addItemInputRef.current?.click();
    };

    const processFile = (file: File) => {
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                if (e.target?.result) {
                    setImageToCrop(e.target.result as string);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handleAddFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            processFile(e.target.files[0]);
            e.target.value = ''; // Reset input
        }
    };

    const handleUpdateImageClick = (itemId: number) => {
        setItemToUpdateId(itemId);
        updateItemInputRef.current?.click();
    };

    const handleUpdateFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
         if (e.target.files && e.target.files[0] && itemToUpdateId !== null) {
            try {
                const imageUrl = await fileToBase64(e.target.files[0]);
                const item = items.find(i => i.id === itemToUpdateId);
                if (item) {
                    onUpdateItem({ ...item, image: imageUrl });
                }
            } catch (error) {
                console.error("Error converting file to base64", error);
            } finally {
                e.target.value = ''; // Reset input
                setItemToUpdateId(null);
            }
        }
    };
    
    const handleTitleUpdate = (item: NewsItem) => (newTitle: string) => {
        onUpdateItem({ ...item, title: newTitle });
    };

    const formatDate = (dateString: string) => {
        const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    // Drag and Drop Handlers
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            processFile(e.dataTransfer.files[0]);
        }
    };

    // Image Cropping Handlers
    const handleCropCancel = () => {
        setImageToCrop(null);
    };

    const handleCropConfirm = () => {
        const image = cropImageRef.current;
        const canvas = cropCanvasRef.current;
        if (!image || !canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        const outputSize = 400; // Output a 400x400px square image
        canvas.width = outputSize;
        canvas.height = outputSize;

        const { naturalWidth: iw, naturalHeight: ih } = image;
        
        const sourceSize = Math.min(iw, ih);
        const sourceX = (iw - sourceSize) / 2;
        const sourceY = (ih - sourceSize) / 2;

        ctx.drawImage(image, sourceX, sourceY, sourceSize, sourceSize, 0, 0, outputSize, outputSize);

        const croppedImageUrl = canvas.toDataURL('image/jpeg', 0.9);
        onAddItem(croppedImageUrl);
        setImageToCrop(null);
    };

    const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
        const img = e.currentTarget;
        const size = Math.min(img.clientWidth, img.clientHeight);
        setCropOverlayStyle({ width: `${size}px`, height: `${size}px` });
    };

    const handleDownloadImage = async (imageUrl: string, title: string) => {
        try {
            const response = await fetch(imageUrl);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            const filename = title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
            a.download = `${filename || 'pro_kids_ac_image'}.jpg`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            a.remove();
        } catch (error) {
            console.error('Error downloading image:', error);
            // Fallback for browsers that might have issues with the blob method
            window.open(imageUrl, '_blank');
        }
    };

    // Swipe and Navigation Handlers for Modal
    const showNextItem = () => {
        if (!selectedItem || sortedItems.length < 2) return;
        const currentIndex = sortedItems.findIndex(item => item.id === selectedItem.id);
        const nextIndex = (currentIndex + 1) % sortedItems.length;
        setSelectedItem(sortedItems[nextIndex]);
    };

    const showPrevItem = () => {
        if (!selectedItem || sortedItems.length < 2) return;
        const currentIndex = sortedItems.findIndex(item => item.id === selectedItem.id);
        const prevIndex = (currentIndex - 1 + sortedItems.length) % sortedItems.length;
        setSelectedItem(sortedItems[prevIndex]);
    };

    const handleTouchStart = (e: React.TouchEvent) => {
        setTouchStartX(e.targetTouches[0].clientX);
        setTouchCurrentX(e.targetTouches[0].clientX);
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (touchStartX === null) return;
        setTouchCurrentX(e.targetTouches[0].clientX);
    };

    const handleTouchEnd = () => {
        if (touchStartX === null || touchCurrentX === null) return;

        const diff = touchStartX - touchCurrentX;
        const swipeThreshold = 50; // pixels

        if (diff > swipeThreshold) {
            showNextItem();
        } else if (diff < -swipeThreshold) {
            showPrevItem();
        }

        setTouchStartX(null);
        setTouchCurrentX(null);
    };

    const offsetX = touchStartX !== null && touchCurrentX !== null ? touchCurrentX - touchStartX : 0;
    const imageTransition = touchStartX === null ? 'transition-transform duration-300 ease-out' : '';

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
                <div className="w-10"></div> {/* Spacer */}
            </header>

            <input type="file" accept="image/*" ref={addItemInputRef} onChange={handleAddFileChange} className="hidden" />
            <input type="file" accept="image/*" ref={updateItemInputRef} onChange={handleUpdateFileChange} className="hidden" />
            <canvas ref={cropCanvasRef} className="hidden" />

            {/* Cropping Modal */}
            {imageToCrop && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 animate-fade-in">
                    <div className="bg-[#2C2C4E] rounded-2xl p-6 w-full max-w-lg mx-auto">
                        <h2 className="text-xl font-bold text-center mb-4">Crop Image</h2>
                        <div className="relative mb-4 bg-black/50 aspect-square w-full max-w-sm mx-auto flex items-center justify-center overflow-hidden">
                            <img ref={cropImageRef} src={imageToCrop} alt="Preview" className="max-w-full max-h-[60vh] object-contain" onLoad={handleImageLoad} />
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="border-4 border-dashed border-white/70" style={cropOverlayStyle}></div>
                            </div>
                        </div>
                        <p className="text-sm text-white/70 text-center mb-6">The image will be cropped to a square from the center.</p>
                        <div className="flex gap-4">
                            <button onClick={handleCropCancel} className="w-full bg-gray-600/50 text-white/80 font-semibold py-2.5 rounded-lg transition-colors hover:bg-gray-600">
                                Cancel
                            </button>
                            <button onClick={handleCropConfirm} className="w-full bg-orange-500 text-white font-semibold py-2.5 rounded-lg transition-colors hover:bg-orange-600">
                                Confirm & Add
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <section className="mb-4 flex justify-end">
                <button
                    onClick={toggleSortOrder}
                    className="flex items-center justify-center gap-2 bg-[#2C2C4E] text-white/80 font-semibold py-2 px-4 rounded-lg transition-colors hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    aria-live="polite"
                >
                    {sortOrder === 'desc' ? (
                        <>
                            <ArrowDownIcon className="h-5 w-5" />
                            <span>{sortNewestLabel}</span>
                        </>
                    ) : (
                        <>
                            <ArrowUpIcon className="h-5 w-5" />
                            <span>{sortOldestLabel}</span>
                        </>
                    )}
                </button>
            </section>

            <main className="grid grid-cols-2 gap-4">
                {isAdminMode && (
                    <div
                        onClick={handleAddItemClick}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`bg-[#2C2C4E] rounded-xl aspect-square flex flex-col items-center justify-center cursor-pointer text-white/70 hover:bg-[#3c3c6e] transition-all duration-300 border-2 border-dashed ${isDragging ? 'border-orange-500 bg-[#3c3c6e]' : 'border-transparent'}`}
                        role="button"
                        aria-label="Add new gallery item"
                    >
                        <PlusIcon className="h-12 w-12 text-orange-500" />
                        <p className="mt-2 font-semibold text-center px-2">Click or Drop Image</p>
                    </div>
                )}
                {sortedItems.map(item => (
                    <div 
                        key={item.id} 
                        className={`bg-[#2C2C4E] rounded-xl overflow-hidden group relative ${!isAdminMode ? 'cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-orange-500/20' : ''}`}
                        onClick={() => !isAdminMode && setSelectedItem(item)}
                    >
                         <div className="relative">
                            <img src={item.image} alt={item.title} className="w-full h-32 object-cover" />
                            {isAdminMode && (
                                <>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); handleUpdateImageClick(item.id); }}
                                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/60 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                        aria-label="Change image"
                                    >
                                        <PencilIcon className="h-5 w-5 text-white" />
                                    </button>
                                </>
                            )}
                        </div>
                        <div className="p-3">
                            <EditableText 
                                as="h3"
                                className="font-semibold leading-tight"
                                isAdminMode={isAdminMode}
                                initialText={item.title}
                                onSave={handleTitleUpdate(item)}
                            />
                            <p className="text-xs text-white/50 mt-1">{formatDate(item.date)}</p>
                        </div>
                         {isAdminMode && (
                            <button 
                                onClick={(e) => { e.stopPropagation(); onDeleteItem(item.id); }}
                                className="absolute top-2 right-2 p-1.5 bg-red-500/80 rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-opacity"
                                aria-label="Delete item"
                            >
                                <TrashIcon className="h-4 w-4 text-white" />
                            </button>
                        )}
                    </div>
                ))}
                 {sortedItems.length === 0 && !isAdminMode && (
                     <div className="col-span-2 text-center py-10">
                        <p className="text-white/70">No news or photos yet.</p>
                    </div>
                )}
            </main>
            
            {selectedItem && (
                <div
                    className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100] p-4 animate-fade-in"
                    onClick={() => setSelectedItem(null)}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="news-item-title"
                >
                    <div
                        className="bg-[#1A1A2E] rounded-2xl p-4 w-full max-w-3xl relative"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="relative"
                            onTouchStart={handleTouchStart}
                            onTouchMove={handleTouchMove}
                            onTouchEnd={handleTouchEnd}
                        >
                             <div className="overflow-hidden rounded-lg">
                                <img
                                    key={selectedItem.id} // Add key to force re-render on item change
                                    src={selectedItem.image}
                                    alt={selectedItem.title}
                                    className={`w-full h-auto max-h-[60vh] object-contain ${imageTransition}`}
                                    style={{ transform: `translateX(${offsetX}px)` }}
                                    draggable="false"
                                />
                            </div>
                           
                            {sortedItems.length > 1 && (
                                <>
                                <button
                                    onClick={(e) => { e.stopPropagation(); showPrevItem(); }}
                                    className="absolute top-1/2 left-2 -translate-y-1/2 p-2 bg-black/50 rounded-full hover:bg-black/80 transition-colors hidden md:block"
                                    aria-label="Previous image"
                                >
                                    <ChevronLeftIcon className="h-6 w-6 text-white" />
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); showNextItem(); }}
                                    className="absolute top-1/2 right-2 -translate-y-1/2 p-2 bg-black/50 rounded-full hover:bg-black/80 transition-colors hidden md:block"
                                    aria-label="Next image"
                                >
                                    <ChevronRightIcon className="h-6 w-6 text-white" />
                                </button>
                                </>
                            )}
                        </div>

                        <div className="mt-4 flex flex-col sm:flex-row justify-between items-start">
                            <div className="flex-grow mb-4 sm:mb-0">
                                <h3 id="news-item-title" className="text-xl font-bold">{selectedItem.title}</h3>
                                <p className="text-sm text-white/70 mt-1">{formatDate(selectedItem.date)}</p>
                            </div>
                            <button
                                onClick={() => handleDownloadImage(selectedItem.image, selectedItem.title)}
                                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-orange-500 text-white font-semibold py-2 px-4 rounded-lg transition-colors hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1A1A2E] focus:ring-orange-500"
                                aria-label="Download image"
                            >
                                <DownloadIcon className="h-5 w-5" />
                                <span>Download</span>
                            </button>
                        </div>
                        <button
                            onClick={() => setSelectedItem(null)}
                            className="absolute -top-3 -right-3 p-1.5 bg-gray-800 rounded-full hover:bg-gray-700 transition-colors shadow-lg"
                            aria-label="Close image viewer"
                        >
                           <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6 text-white"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default NewsGallery;