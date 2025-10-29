import React, { useState, useMemo } from 'react';
import { ArrowLeftIcon, SearchIcon, ArrowUpIcon, ArrowDownIcon } from './Icons';
import { Player } from '../data/players';
import PlayerCard from './PlayerCard';
import EditableText from './EditableText';

interface PlayerListProps {
    players: Player[];
    onSelectPlayer: (player: Player) => void;
    onBack: () => void;
    isAdminMode: boolean;
    title: string;
    onTitleChange: (newTitle: string) => void;
}

const PlayerList: React.FC<PlayerListProps> = ({ players, onSelectPlayer, onBack, isAdminMode, title, onTitleChange }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStat, setFilterStat] = useState('');
    const [filterOperator, setFilterOperator] = useState<'gt' | 'lt' | 'eq'>('gt');
    const [filterValue, setFilterValue] = useState('');
    const [activeFilter, setActiveFilter] = useState<{ stat: string; operator: string; value: number } | null>(null);
    const [sortOrder, setSortOrder] = useState<'age-asc' | 'age-desc' | null>(null);

    const allStats = useMemo(() => {
        const statsSet = new Set<string>();
        players.forEach(player => {
            player.stats.forEach(stat => {
                statsSet.add(stat.label);
            });
        });
        return Array.from(statsSet).sort();
    }, [players]);

    const handleApplyFilter = () => {
        const value = parseInt(filterValue, 10);
        if (filterStat && !isNaN(value)) {
            setActiveFilter({
                stat: filterStat,
                operator: filterOperator,
                value: value
            });
        }
    };

    const handleClearFilter = () => {
        setActiveFilter(null);
        setFilterStat('');
        setFilterOperator('gt');
        setFilterValue('');
    };

    const sortedAndFilteredPlayers = useMemo(() => {
        const result = players
            .filter(player => player.name.toLowerCase().includes(searchQuery.toLowerCase()))
            .filter(player => {
                if (!activeFilter) {
                    return true;
                }
                const playerStat = player.stats.find(s => s.label === activeFilter.stat);
                if (!playerStat) return false;
                const statValue = parseInt(playerStat.value, 10);
                if (isNaN(statValue)) return false;

                switch (activeFilter.operator) {
                    case 'gt': return statValue > activeFilter.value;
                    case 'lt': return statValue < activeFilter.value;
                    case 'eq': return statValue === activeFilter.value;
                    default: return true;
                }
            });

        if (sortOrder === 'age-asc') {
            result.sort((a, b) => a.age - b.age);
        } else if (sortOrder === 'age-desc') {
            result.sort((a, b) => b.age - a.age);
        }
        
        return result;
    }, [players, searchQuery, activeFilter, sortOrder]);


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

            <div className="relative mb-6">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <SearchIcon className="h-5 w-5 text-white/50" />
                </span>
                <input
                    type="text"
                    placeholder="Search players by name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#2C2C4E] border border-transparent rounded-lg py-2.5 pl-10 pr-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
            </div>

            <section className="mb-6 bg-[#2C2C4E] p-4 rounded-xl space-y-4">
                <h3 className="text-md font-semibold text-white/90">Filter by Stats</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="col-span-1 sm:col-span-2">
                        <label htmlFor="stat-select" className="block text-sm font-medium text-white/70 mb-1">Stat</label>
                        <select
                            id="stat-select"
                            value={filterStat}
                            onChange={(e) => setFilterStat(e.target.value)}
                            className="w-full bg-[#1A1A2E] border border-transparent rounded-lg py-2.5 px-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                        >
                            <option value="">Select a stat...</option>
                            {allStats.map(stat => (
                                <option key={stat} value={stat}>{stat}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="stat-value" className="block text-sm font-medium text-white/70 mb-1">Value</label>
                        <input
                            type="number"
                            id="stat-value"
                            placeholder="e.g., 10"
                            value={filterValue}
                            onChange={(e) => setFilterValue(e.target.value)}
                            className="w-full bg-[#1A1A2E] border border-transparent rounded-lg py-2.5 px-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-white/70 mb-2">Condition</label>
                    <div className="flex bg-[#1A1A2E] rounded-lg p-1">
                        {(['gt', 'lt', 'eq'] as const).map(op => (
                            <button
                                key={op}
                                onClick={() => setFilterOperator(op)}
                                className={`w-full py-1.5 text-sm font-semibold rounded-md transition-colors ${
                                    filterOperator === op ? 'bg-orange-500 text-white' : 'text-white/70 hover:bg-white/10'
                                }`}
                            >
                                {op === 'gt' ? '> Greater Than' : op === 'lt' ? '< Less Than' : '= Equal To'}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex gap-4 pt-2">
                    <button
                        onClick={handleApplyFilter}
                        disabled={!filterStat || !filterValue}
                        className="w-full bg-orange-500 text-white font-semibold py-2.5 rounded-lg transition-colors hover:bg-orange-600 disabled:bg-gray-500 disabled:cursor-not-allowed"
                    >
                        Apply Filter
                    </button>
                    <button
                        onClick={handleClearFilter}
                        className="w-full bg-gray-600/50 text-white/80 font-semibold py-2.5 rounded-lg transition-colors hover:bg-gray-600"
                    >
                        Clear
                    </button>
                </div>
            </section>
            
            <section className="mb-4 bg-[#2C2C4E] p-4 rounded-xl space-y-2">
                <h3 className="text-md font-semibold text-white/90">Sort by Age</h3>
                <div className="flex bg-[#1A1A2E] rounded-lg p-1">
                    <button
                        onClick={() => setSortOrder('age-asc')}
                        className={`w-full flex justify-center items-center gap-2 py-1.5 text-sm font-semibold rounded-md transition-colors ${
                            sortOrder === 'age-asc' ? 'bg-orange-500 text-white' : 'text-white/70 hover:bg-white/10'
                        }`}
                    >
                        <ArrowUpIcon className="h-4 w-4" /> Ascending
                    </button>
                    <button
                        onClick={() => setSortOrder('age-desc')}
                        className={`w-full flex justify-center items-center gap-2 py-1.5 text-sm font-semibold rounded-md transition-colors ${
                            sortOrder === 'age-desc' ? 'bg-orange-500 text-white' : 'text-white/70 hover:bg-white/10'
                        }`}
                    >
                        <ArrowDownIcon className="h-4 w-4" /> Descending
                    </button>
                </div>
                {sortOrder && (
                    <button
                        onClick={() => setSortOrder(null)}
                        className="w-full text-center text-xs text-orange-400 hover:text-orange-300 pt-1"
                    >
                        Clear Sort
                    </button>
                )}
            </section>

            <div className="space-y-4">
                {sortedAndFilteredPlayers.length > 0 ? (
                    sortedAndFilteredPlayers.map((player) => (
                        <PlayerCard 
                            key={player.id} 
                            player={player} 
                            onClick={onSelectPlayer} 
                        />
                    ))
                ) : (
                    <div className="text-center py-10 bg-[#2C2C4E] rounded-xl">
                        <p className="text-white/70">No players match the current criteria.</p>
                        {(searchQuery || activeFilter) &&
                            <button onClick={() => { setSearchQuery(''); handleClearFilter(); }} className="mt-4 text-sm text-orange-400 hover:text-orange-300">
                                Clear all filters
                            </button>
                        }
                    </div>
                )}
            </div>
        </div>
    );
};

export default PlayerList;
