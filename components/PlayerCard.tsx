import React from 'react';
import { Player } from '../data/players';

interface PlayerCardProps {
    player: Player;
    onClick: (player: Player) => void;
}

const PlayerCard: React.FC<PlayerCardProps> = ({ player, onClick }) => {
    return (
        <div
            onClick={() => onClick(player)}
            className="bg-[#2C2C4E] rounded-xl p-4 flex items-center cursor-pointer transition-transform hover:scale-105"
        >
            <img
                src={player.photo}
                alt={player.name}
                className="w-16 h-16 rounded-full object-cover border-2 border-orange-500"
            />
            <div className="ml-4">
                <p className="text-lg font-bold">{player.name}</p>
                <p className="text-sm text-white/70">{player.position} • Age: {player.age}</p>
            </div>
        </div>
    );
};

export default PlayerCard;
