import React, { useRef } from 'react';
import { ArrowLeftIcon, PencilIcon, PlusIcon, TrashIcon } from './Icons';
import type { Player } from '../data/players';
import EditableText from './EditableText';

interface PlayerDetailsProps {
    player: Player;
    onBack: () => void;
    isAdminMode: boolean;
    onPhotoChange: (playerId: number, newPhotoUrl: string) => void;
    onPlayerUpdate: (updatedPlayer: Player) => void;
}

const fileToBase64 = (file: File): Promise<string> => 
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
    });

const PlayerDetails: React.FC<PlayerDetailsProps> = ({ player, onBack, isAdminMode, onPhotoChange, onPlayerUpdate }) => {
    const photoInputRef = useRef<HTMLInputElement>(null);

    // FIX: Added curly braces to the catch block to ensure correct error handling and prevent cascading scope issues.
    const handlePhotoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            try {
                const base64Photo = await fileToBase64(event.target.files[0]);
                onPhotoChange(player.id, base64Photo);
            } catch (error) {
                console.error("Error converting file to base64", error);
            }
        }
    };

    const triggerPhotoSelect = () => photoInputRef.current?.click();
    
    const handleTextUpdate = (field: keyof Pick<Player, 'name' | 'position'>) => (newValue: string) => {
        onPlayerUpdate({ ...player, [field]: newValue });
    };

    const handleAgeUpdate = (newAgeString: string) => {
        const newAge = parseInt(newAgeString, 10);
        if (!isNaN(newAge) && newAge > 0) {
            onPlayerUpdate({ ...player, age: newAge });
        }
    };

    const handleStatUpdate = (index: number, field: 'label' | 'value') => (newValue: string) => {
        const newStats = [...player.stats];
        newStats[index] = { ...newStats[index], [field]: newValue };
        onPlayerUpdate({ ...player, stats: newStats });
    };

    const handlePerfUpdate = (perfId: number, field: keyof Omit<Player['recentPerformance'][0], 'id'>) => (newValue: string) => {
        const newPerf = player.recentPerformance.map(p =>
            p.id === perfId ? { ...p, [field]: newValue } : p
        );
        onPlayerUpdate({ ...player, recentPerformance: newPerf });
    };

    const handleAddPerformance = () => {
        const newPerformance = {
            id: Date.now(),
            opponent: 'New Opponent',
            score: '0-0 D',
            performance: 'Performance Details'
        };
        const updatedPerformances = [newPerformance, ...player.recentPerformance];
        onPlayerUpdate({ ...player, recentPerformance: updatedPerformances });
    };

    const handleDeletePerformance = (perfIdToDelete: number) => {
        const updatedPerformances = player.recentPerformance.filter(p => p.id !== perfIdToDelete);
        onPlayerUpdate({ ...player, recentPerformance: updatedPerformances });
    };


    return (
        <div className="animate-fade-in">
            {/* Header */}
            <header className="flex items-center mb-6">
                <button onClick={onBack} className="p-2 rounded-full hover:bg-white/10 transition-colors">
                    <ArrowLeftIcon className="h-6 w-6" />
                </button>
                <h1 className="text-xl font-bold mx-auto">Player Profile</h1>
                <div className="w-10"></div> {/* Spacer to balance the back button */}
            </header>

            {/* Player Info */}
            <section className="text-center mb-8">
                <div className="relative w-32 h-32 mx-auto group">
                    <img
                        src={player.photo}
                        alt={player.name}
                        className="w-32 h-32 rounded-full mx-auto border-4 border-orange-500 object-cover"
                    />
                    {isAdminMode && (
                        <button 
                            onClick={triggerPhotoSelect}
                            className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            aria-label="Change player photo"
                        >
                            <PencilIcon className="h-8 w-8 text-white" />
                        </button>
                    )}
                </div>
                <input type="file" accept="image/*" ref={photoInputRef} onChange={handlePhotoChange} className="hidden" />
                <EditableText
                    as="h2"
                    className="text-3xl font-bold mt-4"
                    isAdminMode={isAdminMode}
                    initialText={player.name}
                    onSave={handleTextUpdate('name')}
                />
                <EditableText
                    as="p"
                    className="text-lg text-white/70"
                    isAdminMode={isAdminMode}
                    initialText={player.position}
                    onSave={handleTextUpdate('position')}
                />
                <div className="text-lg text-white/70 flex items-center justify-center gap-1.5 mt-1">
                    <span>Age:</span>
                    <EditableText
                        as="span"
                        className="font-semibold"
                        inputClassName="w-16"
                        isAdminMode={isAdminMode}
                        initialText={String(player.age)}
                        onSave={handleAgeUpdate}
                    />
                </div>
            </section>

            {/* Stats Grid */}
            <section className="mb-8">
                <h3 className="text-lg font-semibold mb-4 text-right">Player Stats</h3>
                <div className="grid grid-cols-3 gap-4">
                    {player.stats.map((stat, index) => (
                        <div key={index} className="bg-[#2C2C4E] rounded-xl p-4 text-center">
                            <EditableText 
                                as="p"
                                className="text-2xl font-bold text-orange-500"
                                isAdminMode={isAdminMode}
                                initialText={String(stat.value)}
                                onSave={handleStatUpdate(index, 'value')}
                            />
                            <EditableText
                                as="p"
                                className="text-sm text-white/70"
                                isAdminMode={isAdminMode}
                                initialText={stat.label}
                                onSave={handleStatUpdate(index, 'label')}
                            />
                        </div>
                    ))}
                </div>
            </section>

            {/* Recent Performance */}
            <section>
                 <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">Recent Performance</h3>
                    {isAdminMode && (
                        <button
                            onClick={handleAddPerformance}
                            className="p-1.5 bg-orange-500 rounded-full hover:bg-orange-600 transition-colors"
                            aria-label="Add new performance"
                        >
                            <PlusIcon className="h-5 w-5 text-white" />
                        </button>
                    )}
                </div>
                <div className="space-y-3">
                    {player.recentPerformance.length > 0 ? (
                        player.recentPerformance.map((match) => (
                            <div key={match.id} className="bg-[#2C2C4E] rounded-xl p-4 flex justify-between items-center relative group">
                                <div>
                                    <div className="font-semibold flex items-center">
                                        vs&nbsp;
                                        <EditableText 
                                            as="span"
                                            isAdminMode={isAdminMode}
                                            initialText={match.opponent}
                                            onSave={handlePerfUpdate(match.id, 'opponent')}
                                        />
                                    </div>
                                    <EditableText 
                                        as="p"
                                        className="text-sm text-white/70"
                                        isAdminMode={isAdminMode}
                                        initialText={match.performance}
                                        onSave={handlePerfUpdate(match.id, 'performance')}
                                    />
                                </div>
                                <EditableText
                                    as="p"
                                    className={`font-bold px-3 py-1 rounded-full text-sm ${
                                        match.score.includes('W') ? 'bg-green-500/20 text-green-400' :
                                        match.score.includes('D') ? 'bg-yellow-500/20 text-yellow-400' :
                                        'bg-red-500/20 text-red-400'
                                    }`}
                                    inputClassName="w-20"
                                    isAdminMode={isAdminMode}
                                    initialText={match.score}
                                    onSave={handlePerfUpdate(match.id, 'score')}
                                />
                                {isAdminMode && (
                                    <button
                                        onClick={() => handleDeletePerformance(match.id)}
                                        className="absolute top-2 right-2 p-1.5 bg-red-500/80 rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-opacity"
                                        aria-label="Delete performance"
                                    >
                                        <TrashIcon className="h-4 w-4 text-white" />
                                    </button>
                                )}
                            </div>
                        ))
                    ) : (
                         <div className="text-center py-6 bg-[#2C2C4E] rounded-xl">
                            <p className="text-white/70">No performance data recorded.</p>
                            {isAdminMode && <p className="text-sm text-white/50 mt-1">Click the '+' button to add a performance.</p>}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default PlayerDetails;