import React, { useState } from 'react';
import { ArrowLeftIcon, PlusIcon, TrashIcon } from './Icons';
import EditableText from './EditableText';
import type { ScheduleItem } from '../data/schedule';

interface ScheduleProps {
    onBack: () => void;
    isAdminMode: boolean;
    title: string;
    onTitleChange: (newTitle: string) => void;
    events: ScheduleItem[];
    onAddEvent: (event: { team: string; date: string; time: string; imageFile: File; }) => Promise<void>;
    onUpdateEvent: (updatedItem: ScheduleItem) => void;
    onDeleteEvent: (id: number) => void;
}

const Schedule: React.FC<ScheduleProps> = ({ 
    onBack, 
    isAdminMode, 
    title, 
    onTitleChange,
    events,
    onAddEvent,
    onUpdateEvent,
    onDeleteEvent,
}) => {
    // Form state for adding a new event
    const [newTeam, setNewTeam] = useState('');
    const [newDate, setNewDate] = useState('');
    const [newTime, setNewTime] = useState('');
    const [newImageFile, setNewImageFile] = useState<File | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formError, setFormError] = useState('');

    const handleTextUpdate = (event: ScheduleItem, field: 'team') => (newValue: string) => {
        onUpdateEvent({ ...event, [field]: newValue });
    };

    const handleDateUpdate = (event: ScheduleItem) => (e: React.ChangeEvent<HTMLInputElement>) => {
        onUpdateEvent({ ...event, date: e.target.value });
    };
    
    const handleTimeUpdate = (event: ScheduleItem) => (e: React.ChangeEvent<HTMLInputElement>) => {
        onUpdateEvent({ ...event, time: e.target.value });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setNewImageFile(e.target.files[0]);
        }
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTeam.trim() || !newDate || !newTime || !newImageFile) {
            setFormError('Please fill out all fields and select an image.');
            return;
        }
        setFormError('');
        setIsSubmitting(true);
        try {
            await onAddEvent({ team: newTeam, date: newDate, time: newTime, imageFile: newImageFile });
            // Reset form
            setNewTeam('');
            setNewDate('');
            setNewTime('');
            setNewImageFile(null);
            const fileInput = document.getElementById('imageFile') as HTMLInputElement;
            if (fileInput) fileInput.value = '';
        } catch (err) {
            setFormError('Failed to add event. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' };
        return date.toLocaleDateString(undefined, options);
    };
    
    const formatTime = (timeString: string) => {
        if (!timeString) return '';
        const [hours, minutes] = timeString.split(':');
        const hoursNum = parseInt(hours, 10);
        const ampm = hoursNum >= 12 ? 'PM' : 'AM';
        const formattedHours = hoursNum % 12 || 12;
        return `${formattedHours}:${minutes} ${ampm}`;
    };

    const renderContent = () => {
        if (events.length === 0) {
            return (
                <div className="text-center py-10 bg-[#2C2C4E] rounded-xl">
                    <p className="text-white/70">No events scheduled yet.</p>
                    {isAdminMode && <p className="text-sm text-white/50 mt-1">Use the form above to add one.</p>}
                </div>
            );
        }

        const sortedEvents = [...events].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        return (
            <div className="space-y-4">
                {sortedEvents.map(event => (
                    <div key={event.id} className="bg-[#2C2C4E] rounded-xl overflow-hidden shadow-lg relative group">
                        <img src={event.imageUrl} alt={event.team} className="w-full h-40 object-cover" />
                        <div className="p-4">
                            <EditableText 
                                as="h3"
                                className="text-lg font-bold"
                                isAdminMode={isAdminMode}
                                initialText={event.team}
                                onSave={handleTextUpdate(event, 'team')}
                            />
                             <div className="text-white/70 mt-1 flex items-center gap-2 text-sm">
                                {isAdminMode ? (
                                    <div className="flex gap-2 w-full">
                                        <input 
                                            type="date" 
                                            value={event.date}
                                            onChange={handleDateUpdate(event)}
                                            className="bg-transparent border-b border-dashed border-white/30 text-white/70 focus:outline-none focus:border-orange-500 p-1 w-full"
                                            style={{ colorScheme: 'dark' }}
                                        />
                                        <input 
                                            type="time" 
                                            value={event.time || ''}
                                            onChange={handleTimeUpdate(event)}
                                            className="bg-transparent border-b border-dashed border-white/30 text-white/70 focus:outline-none focus:border-orange-500 p-1 w-full"
                                            style={{ colorScheme: 'dark' }}
                                        />
                                    </div>
                                ) : (
                                    <p>{formatDate(event.date)} at {formatTime(event.time)}</p>
                                )}
                            </div>
                        </div>
                        {isAdminMode && (
                            <button 
                                onClick={() => onDeleteEvent(event.id)}
                                className="absolute top-2 right-2 p-1.5 bg-red-500/80 rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-opacity"
                                aria-label="Delete event"
                            >
                                <TrashIcon className="h-4 w-4 text-white" />
                            </button>
                        )}
                    </div>
                ))}
            </div>
        );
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
                    initialText={title}
                    onSave={onTitleChange}
                />
                <div className="w-10"></div> {/* Spacer */}
            </header>

            {isAdminMode && (
                <section className="mb-8 bg-[#2C2C4E] p-4 rounded-xl">
                    <h3 className="text-lg font-semibold text-white mb-4">Add New Schedule Event</h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="teamName" className="block text-sm font-medium text-white/70 mb-1">Team Name</label>
                            <input
                                type="text" id="teamName" value={newTeam} onChange={e => setNewTeam(e.target.value)}
                                placeholder="e.g., Match vs. Team Phoenix"
                                className="w-full bg-[#1A1A2E] border border-transparent rounded-lg py-2.5 px-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                        </div>
                        <div className="flex gap-4">
                            <div className="w-1/2">
                                <label htmlFor="eventDate" className="block text-sm font-medium text-white/70 mb-1">Date</label>
                                <input
                                    type="date" id="eventDate" value={newDate} onChange={e => setNewDate(e.target.value)}
                                    className="w-full bg-[#1A1A2E] border border-transparent rounded-lg py-2.5 px-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                                    style={{ colorScheme: 'dark' }}
                                />
                            </div>
                            <div className="w-1/2">
                                <label htmlFor="eventTime" className="block text-sm font-medium text-white/70 mb-1">Time</label>
                                <input
                                    type="time" id="eventTime" value={newTime} onChange={e => setNewTime(e.target.value)}
                                    className="w-full bg-[#1A1A2E] border border-transparent rounded-lg py-2.5 px-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                                    style={{ colorScheme: 'dark' }}
                                />
                            </div>
                        </div>
                        <div>
                            <label htmlFor="imageFile" className="block text-sm font-medium text-white/70 mb-1">Image</label>
                            <input
                                type="file" id="imageFile" accept="image/*" onChange={handleFileChange}
                                className="w-full text-sm text-white/80 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-500 file:text-white hover:file:bg-orange-600"
                            />
                        </div>
                         {formError && <p className="text-red-400 text-sm text-center">{formError}</p>}
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full flex items-center justify-center gap-2 bg-orange-500 text-white font-semibold py-2.5 rounded-lg transition-colors hover:bg-orange-600 disabled:bg-gray-500 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? 'Adding...' : 'Add Schedule'}
                        </button>
                    </form>
                </section>
            )}

            <main>
                {renderContent()}
            </main>
        </div>
    );
};

export default Schedule;
